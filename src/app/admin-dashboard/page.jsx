'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  Activity,
  BadgeCheck,
  Building2,
  Check,
  CheckCircle2,
  Edit3,
  Globe,
  Home,
  LoaderCircle,
  Mail,
  PlusCircle,
  RefreshCw,
  Search,
  Trash2,
  UserCheck,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import AdminProtectedPage from '../ui/AdminProtectedPage';
import { useCurrentUser } from '../ui/AuthProvider';
import { db } from '../../lib/firebase';
import { uploadFileToStorage } from '../../lib/storage';
import { logActivity } from '../../lib/activityLog';
import { ROLE_LABELS } from '../../lib/rbac';
import AppShell from '../ui/workspace/AppShell';
import StaffHiringPanel from '../ui/workspace/StaffHiringPanel';

const ADMIN_NAV_ITEMS = [
  { id: 'overview', label: 'Platform Overview', Icon: Activity },
  { id: 'societies', label: 'Societies & Apps', Icon: Globe },
  { id: 'users', label: 'Users & Approvals', Icon: Users },
  { id: 'role_requests', label: 'Role Requests', Icon: RefreshCw },
  { id: 'properties', label: 'Property Approvals', Icon: Home },
  { id: 'agents', label: 'Agents & Applications', Icon: BadgeCheck },
  { id: 'staff', label: 'Staff & Team', Icon: UserCheck },
  { id: 'buildings', label: 'Buildings', Icon: Building2 },
  { id: 'logs', label: 'Audit Logs & Support', Icon: Mail },
  { id: 'profile', label: 'Admin Profile', Icon: UserRound },
];

const AGENT_ROLES = [
  'Operations Agent',
  'Leasing Agent',
  'Support Agent',
  'Verification Specialist',
  'Regional Coordinator',
];

function fmtDate(ts) {
  if (!ts) return '—';
  try {
    const d = typeof ts.toDate === 'function' ? ts.toDate() : new Date(ts);
    return d.toLocaleDateString();
  } catch {
    return '—';
  }
}

function AdminDashboardContent() {
  const { user, profile } = useCurrentUser();
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  const [usersList, setUsersList] = useState([]);
  const [societies, setSocieties] = useState([]);
  const [societyApps, setSocietyApps] = useState([]);
  const [roleRequests, setRoleRequests] = useState([]);
  const [properties, setProperties] = useState([]);
  const [agentApps, setAgentApps] = useState([]);
  const [agentsList, setAgentsList] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [contactMessages, setContactMessages] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);

  const [newSocietyForm, setNewSocietyForm] = useState({
    name: '',
    code: '',
    city: '',
    address: '',
    contactEmail: '',
    contactPhone: '',
  });
  const [adminProfileForm, setAdminProfileForm] = useState({
    name: '',
    phone: '',
    city: '',
    address: '',
  });

  // Filters
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [agentSearch, setAgentSearch] = useState('');
  const [agentStatusFilter, setAgentStatusFilter] = useState('all');
  const [propFilter, setPropFilter] = useState('all');

  // Modals & Forms
  const [selectedUser, setSelectedUser] = useState(null);
  const [editingUser, setEditingUser] = useState(null);
  const [userEditForm, setUserEditForm] = useState({ name: '', phone: '', role: 'owner', city: '' });

  const [showAgentForm, setShowAgentForm] = useState(false);
  const [editingAgentId, setEditingAgentId] = useState(null);
  const [agentForm, setAgentForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    agentRole: 'Operations Agent',
    accountStatus: 'active',
    joiningDate: new Date().toISOString().slice(0, 10),
    responsibilities: '',
  });
  const [agentPhotoFile, setAgentPhotoFile] = useState(null);
  const [selectedAgent, setSelectedAgent] = useState(null);

  const [actionBusy, setActionBusy] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const loadAll = useCallback(async () => {
    if (!db) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [u, soc, socApps, rReqs, p, aa, ag, b, inq, cm, logs] = await Promise.all([
        getDocs(collection(db, 'users')).catch(() => null),
        getDocs(collection(db, 'societies')).catch(() => null),
        getDocs(query(collection(db, 'society_applications'), orderBy('createdAt', 'desc'))).catch(() => null),
        getDocs(query(collection(db, 'role_change_requests'), orderBy('createdAt', 'desc'))).catch(() => null),
        getDocs(query(collection(db, 'properties'), orderBy('createdAt', 'desc'))).catch(() => null),
        getDocs(collection(db, 'agentApplications')).catch(() => null),
        getDocs(collection(db, 'agents')).catch(() => null),
        getDocs(query(collection(db, 'buildings'), orderBy('createdAt', 'desc'))).catch(() => null),
        getDocs(query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'), limit(50))).catch(() => null),
        getDocs(query(collection(db, 'contactMessages'), orderBy('createdAt', 'desc'), limit(50))).catch(() => null),
        getDocs(query(collection(db, 'activity_logs'), orderBy('createdAt', 'desc'), limit(80))).catch(() => null),
      ]);

      setUsersList(u ? u.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
      setSocieties(soc ? soc.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
      setSocietyApps(socApps ? socApps.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
      setRoleRequests(rReqs ? rReqs.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
      setProperties(p ? p.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
      setAgentApps(aa ? aa.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
      setAgentsList(ag ? ag.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
      setBuildings(b ? b.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
      setInquiries(inq ? inq.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
      setContactMessages(cm ? cm.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
      setActivityLogs(logs ? logs.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (profile) {
      setAdminProfileForm({
        name: profile.name || user?.displayName || '',
        phone: profile.phone || '',
        city: profile.city || '',
        address: profile.address || '',
      });
    }
  }, [profile, user]);

  const handleCreateSociety = async (e) => {
    e.preventDefault();
    if (!db) return;
    setActionBusy('create-society');
    setErr('');
    setMsg('');
    try {
      const code = newSocietyForm.code.trim().toUpperCase();
      const sRef = await addDoc(collection(db, 'societies'), {
        name: newSocietyForm.name.trim(),
        code,
        city: newSocietyForm.city.trim(),
        address: newSocietyForm.address.trim(),
        contactEmail: newSocietyForm.contactEmail.trim(),
        contactPhone: newSocietyForm.contactPhone.trim(),
        status: 'active',
        adminUid: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setNewSocietyForm({ name: '', code: '', city: '', address: '', contactEmail: '', contactPhone: '' });
      setMsg(`Created Society "${newSocietyForm.name}" with code ${code}.`);
      await logActivity({
        actorUid: user.uid,
        actorEmail: user.email || '',
        actorRole: 'super_admin',
        action: 'Society Created',
        targetType: 'societies',
        targetId: sRef.id,
        description: `Created Society ${newSocietyForm.name} (${code})`,
      });
      await loadAll();
    } catch (error) {
      setErr(error.message || 'Could not create society.');
    } finally {
      setActionBusy('');
    }
  };

  const handleModerateSocietyApp = async (app, nextStatus) => {
    setActionBusy(app.id);
    setErr('');
    setMsg('');
    try {
      if (nextStatus === 'approved') {
        const prefix = (app.societyName || 'SOC').replace(/[^A-Za-z0-9]/g, '').slice(0, 6).toUpperCase();
        const generatedCode = app.preferredCode || `${prefix}-${new Date().getFullYear()}`;
        const socRef = await addDoc(collection(db, 'societies'), {
          name: app.societyName,
          code: generatedCode,
          city: app.city || '',
          address: app.address || '',
          contactEmail: app.contactEmail || '',
          contactPhone: app.contactPhone || '',
          logoUrl: app.logoUrl || '',
          description: app.description || '',
          status: 'active',
          adminUid: app.applicantUid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        await updateDoc(doc(db, 'society_applications', app.id), {
          status: 'approved',
          generatedCode,
          societyId: socRef.id,
          reviewedBy: user.uid,
          reviewedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        if (app.applicantUid) {
          await updateDoc(doc(db, 'users', app.applicantUid), {
            role: 'society_admin',
            societyId: socRef.id,
            societyName: app.societyName,
            societyCode: generatedCode,
            societyVerified: true,
            approvalStatus: 'approved',
            updatedAt: serverTimestamp(),
          }).catch(() => {});

          await addDoc(collection(db, 'notifications'), {
            recipientUid: app.applicantUid,
            title: 'Society Registration Approved',
            message: `${app.societyName} is approved! Your Society Code is ${generatedCode}.`,
            type: 'society',
            linkTab: 'overview',
            read: false,
            createdAt: serverTimestamp(),
          }).catch(() => {});
        }
        setMsg(`Approved ${app.societyName} (Code: ${generatedCode}).`);
      } else {
        await updateDoc(doc(db, 'society_applications', app.id), {
          status: 'rejected',
          reviewedBy: user.uid,
          reviewedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setMsg(`Rejected application for ${app.societyName}.`);
      }
      await loadAll();
    } catch (error) {
      setErr(error.message || 'Could not process society application.');
    } finally {
      setActionBusy('');
    }
  };

  const handleGlobalRoleRequest = async (req, nextStatus) => {
    setActionBusy(req.id);
    setErr('');
    setMsg('');
    try {
      let reason = '';
      if (nextStatus === 'rejected') {
        reason = window.prompt('Rejection reason (optional):', '') || '';
      }
      await updateDoc(doc(db, 'role_change_requests', req.id), {
        status: nextStatus,
        rejectionReason: reason,
        reviewedBy: user.uid,
        reviewedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      if (nextStatus === 'approved') {
        await updateDoc(doc(db, 'users', req.userUid), {
          role: req.requestedRole,
          approvalStatus: 'approved',
          updatedAt: serverTimestamp(),
        });
      }
      await addDoc(collection(db, 'notifications'), {
        recipientUid: req.userUid,
        title: `Role Change ${nextStatus === 'approved' ? 'Approved' : 'Rejected'}`,
        message:
          nextStatus === 'approved'
            ? `Your role has been updated to ${ROLE_LABELS[req.requestedRole] || req.requestedRole}.`
            : `Your role request was rejected.${reason ? ` Note: ${reason}` : ''}`,
        type: 'role',
        linkTab: 'overview',
        read: false,
        createdAt: serverTimestamp(),
      }).catch(() => {});
      setMsg(`Role request ${nextStatus}.`);
      await loadAll();
    } catch (error) {
      setErr(error.message || 'Could not update role request.');
    } finally {
      setActionBusy('');
    }
  };

  const handleSaveAdminProfile = async (e) => {
    e.preventDefault();
    if (!db || !user) return;
    setActionBusy('admin-profile');
    setErr('');
    setMsg('');
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        name: adminProfileForm.name.trim(),
        phone: adminProfileForm.phone.trim(),
        city: adminProfileForm.city.trim(),
        address: adminProfileForm.address.trim(),
        updatedAt: serverTimestamp(),
      });
      setMsg('Admin profile updated.');
    } catch (error) {
      setErr(error.message || 'Could not update admin profile.');
    } finally {
      setActionBusy('');
    }
  };

  const handleApproveUser = async (target, nextApproval) => {
    setActionBusy(target.id);
    setErr('');
    setMsg('');
    try {
      await updateDoc(doc(db, 'users', target.id), {
        approvalStatus: nextApproval,
        updatedAt: serverTimestamp(),
      });
      await logActivity({
        actorUid: user.uid,
        actorName: profile?.name || user.displayName || '',
        actorEmail: user.email || '',
        actorRole: 'admin',
        action: `Portal Access ${nextApproval === 'approved' ? 'Approved' : 'Rejected'}`,
        targetType: 'users',
        targetId: target.id,
        description: `Set portal approvalStatus=${nextApproval} for ${target.email || target.id}`,
      });
      setMsg(`User ${target.name || target.email} portal access set to ${nextApproval}.`);
      await loadAll();
    } catch (error) {
      setErr(error.message || 'Could not update approval status.');
    } finally {
      setActionBusy('');
    }
  };

  const handleHirePion = async (target) => {
    const isCurrentlyPion = target.role === 'pion';
    const nextRole = isCurrentlyPion ? 'property_manager' : 'pion';
    setActionBusy(target.id);
    setErr('');
    setMsg('');
    try {
      await updateDoc(doc(db, 'users', target.id), {
        role: nextRole,
        approvalStatus: 'approved',
        societyVerified: true,
        societyName: target.societyName || 'Malir',
        updatedAt: serverTimestamp(),
      });
      await logActivity({
        actorUid: user.uid,
        actorName: profile?.name || user.displayName || '',
        actorEmail: user.email || '',
        actorRole: 'admin',
        action: isCurrentlyPion ? 'PION Role Removed' : 'PION Hired',
        targetType: 'users',
        targetId: target.id,
        description: `Updated ${target.email || target.id} role to ${nextRole}`,
      });
      setMsg(
        isCurrentlyPion
          ? `${target.name || target.email} removed from PION.`
          : `${target.name || target.email} hired as Operations PION with Admin Console access.`
      );
      await loadAll();
    } catch (error) {
      setErr(error.message || 'Could not update PION status.');
    } finally {
      setActionBusy('');
    }
  };

  const handleToggleUserStatus = async (target) => {
    setActionBusy(target.id);
    setErr('');
    setMsg('');
    const nextStatus = target.accountStatus === 'suspended' ? 'active' : 'suspended';
    try {
      await updateDoc(doc(db, 'users', target.id), {
        accountStatus: nextStatus,
        approvalStatus: nextStatus === 'suspended' ? 'suspended' : 'approved',
        updatedAt: serverTimestamp(),
      });
      await logActivity({
        actorUid: user.uid,
        actorName: profile?.name || user.displayName || '',
        actorEmail: user.email || '',
        actorRole: 'admin',
        action: nextStatus === 'suspended' ? 'Account Suspended' : 'Account Activated',
        targetType: 'users',
        targetId: target.id,
        description: `${nextStatus} account for ${target.email || target.id}`,
      });
      setMsg(`User ${target.name || target.email} is now ${nextStatus}.`);
      await loadAll();
    } catch (error) {
      setErr(error.message || 'Could not update user status.');
    } finally {
      setActionBusy('');
    }
  };

  const handleSaveUserEdit = async (e) => {
    e.preventDefault();
    if (!editingUser || !db) return;
    setActionBusy(editingUser.id);
    setErr('');
    try {
      await updateDoc(doc(db, 'users', editingUser.id), {
        name: userEditForm.name.trim(),
        phone: userEditForm.phone.trim(),
        city: userEditForm.city.trim(),
        role: userEditForm.role,
        updatedAt: serverTimestamp(),
      });
      if (userEditForm.role === 'admin') {
        await setDoc(doc(db, 'admins', editingUser.id), {
          uid: editingUser.id,
          grantedBy: user.uid,
          grantedAt: serverTimestamp(),
        });
      } else if (editingUser.role === 'admin' && userEditForm.role !== 'admin') {
        await deleteDoc(doc(db, 'admins', editingUser.id)).catch(() => {});
      }
      setEditingUser(null);
      setMsg('User updated.');
      await loadAll();
    } catch (error) {
      setErr(error.message || 'Could not update user.');
    } finally {
      setActionBusy('');
    }
  };

  const handleDeleteUser = async (target) => {
    if (!window.confirm(`Delete user ${target.name || target.email}? This cannot be undone.`)) return;
    setActionBusy(target.id);
    setErr('');
    try {
      await deleteDoc(doc(db, 'users', target.id));
      await deleteDoc(doc(db, 'admins', target.id)).catch(() => {});
      setMsg('User account removed from database.');
      await loadAll();
    } catch (error) {
      setErr(error.message || 'Could not delete user.');
    } finally {
      setActionBusy('');
    }
  };

  const saveAgent = async (e) => {
    e.preventDefault();
    if (!db || !user) return;
    setActionBusy('agent-form');
    setErr('');
    setMsg('');
    try {
      const existing = editingAgentId ? agentsList.find((a) => a.id === editingAgentId) : null;
      let photoURL = existing?.photoURL || '';
      if (agentPhotoFile) {
        photoURL = await uploadFileToStorage(`profile-images/${user.uid}`, agentPhotoFile);
      }

      const payload = {
        fullName: agentForm.fullName.trim(),
        email: agentForm.email.trim(),
        phone: agentForm.phone.trim(),
        photoURL,
        agentRole: agentForm.agentRole,
        accountRole: agentForm.agentRole,
        accountStatus: agentForm.accountStatus,
        approvalStatus: agentForm.accountStatus === 'active' ? 'approved' : 'suspended',
        joiningDate: agentForm.joiningDate,
        responsibilities: agentForm.responsibilities.trim(),
        updatedAt: serverTimestamp(),
      };

      if (editingAgentId) {
        await updateDoc(doc(db, 'agents', editingAgentId), payload);
        setMsg(`Updated agent ${payload.fullName}.`);
      } else {
        const ref = await addDoc(collection(db, 'agents'), {
          ...payload,
          createdAt: serverTimestamp(),
        });
        await logActivity({
          actorUid: user.uid,
          actorName: profile?.name || user.displayName || '',
          actorEmail: user.email || '',
          actorRole: 'admin',
          action: 'Agent Added',
          targetType: 'agents',
          targetId: ref.id,
          description: `Added agent ${payload.fullName} (${payload.agentRole})`,
        });
        setMsg(`Added agent ${payload.fullName}.`);
      }

      setEditingAgentId(null);
      setAgentForm({
        fullName: '',
        email: '',
        phone: '',
        agentRole: 'Operations Agent',
        accountStatus: 'active',
        joiningDate: new Date().toISOString().slice(0, 10),
        responsibilities: '',
      });
      setAgentPhotoFile(null);
      setShowAgentForm(false);
      await loadAll();
    } catch (error) {
      setErr(error.message || 'Could not save agent.');
    } finally {
      setActionBusy('');
    }
  };

  const removeAgent = async (agent) => {
    if (!db || !window.confirm(`Remove agent ${agent.fullName}?`)) return;
    await deleteDoc(doc(db, 'agents', agent.id));
    await logActivity({
      actorUid: user.uid,
      actorName: profile?.name || user.displayName || '',
      actorEmail: user.email || '',
      actorRole: 'admin',
      action: 'Agent Removed',
      targetType: 'agents',
      targetId: agent.id,
      description: `Removed agent ${agent.fullName}`,
    });
    await loadAll();
  };

  const toggleAgentStatus = async (agent) => {
    const next = agent.accountStatus === 'active' ? 'inactive' : 'active';
    await updateDoc(doc(db, 'agents', agent.id), {
      accountStatus: next,
      approvalStatus: next === 'active' ? 'approved' : 'suspended',
      updatedAt: serverTimestamp(),
    });
    await loadAll();
  };

  const moderateProperty = async (prop, newApproval) => {
    setActionBusy(prop.id);
    try {
      await updateDoc(doc(db, 'properties', prop.id), {
        approvalStatus: newApproval,
        status: newApproval === 'approved' ? 'published' : prop.status || 'Active',
        updatedAt: serverTimestamp(),
      });
      await loadAll();
    } finally {
      setActionBusy('');
    }
  };

  // Overview stats
  const totalOwners = usersList.filter((u) => (u.role || 'owner') === 'owner').length;
  const totalManagers = usersList.filter((u) => u.role === 'property_manager').length;
  const totalStaff = usersList.filter((u) => u.role === 'maintenance_staff').length;
  const totalTenants = usersList.filter((u) => u.role === 'tenant').length;
  const activeUsers = usersList.filter((u) => u.accountStatus !== 'suspended' && u.approvalStatus !== 'suspended').length;
  const suspendedUsers = usersList.length - activeUsers;

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return usersList.filter((u) => {
      const matchQ =
        !q ||
        (u.name || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q);
      const r = u.role || 'owner';
      const matchRole = userRoleFilter === 'all' || r === userRoleFilter;
      return matchQ && matchRole;
    });
  }, [usersList, userSearch, userRoleFilter]);

  const filteredAgents = useMemo(() => {
    const q = agentSearch.trim().toLowerCase();
    return agentsList.filter((a) => {
      const matchQ =
        !q ||
        (a.fullName || '').toLowerCase().includes(q) ||
        (a.email || '').toLowerCase().includes(q) ||
        (a.agentRole || '').toLowerCase().includes(q);
      const st = a.accountStatus || (a.approvalStatus === 'approved' ? 'active' : 'inactive');
      const matchSt = agentStatusFilter === 'all' || st === agentStatusFilter;
      return matchQ && matchSt;
    });
  }, [agentsList, agentSearch, agentStatusFilter]);

  const filteredProperties = properties.filter(
    (p) => propFilter === 'all' || (p.approvalStatus || 'pending') === propFilter
  );

  const currentAdminTab = ADMIN_NAV_ITEMS.find((t) => t.id === tab);

  return (
    <AppShell
      title={`Admin · ${currentAdminTab?.label || 'Overview'}`}
      navItems={ADMIN_NAV_ITEMS}
      activeTab={tab}
      onSelectTab={setTab}
      isAdminShell={true}
      onRefresh={loadAll}
    >
        <div className="dashboard-welcome" style={{ marginBottom: 22 }}>
          <div>
            <p className="eyebrow eyebrow--dark">
              <span />
              PRIVATE ADMIN CONSOLE
            </p>
            <h1>ESTAVO Administration</h1>
            <p>
              Manage registered users, roles, agents &amp; team members, properties, and system audit logs.
            </p>
          </div>
        </div>

        {err && <p className="auth-error">{err}</p>}
        {msg && (
          <p className="listing-sent" style={{ marginBottom: 14 }}>
            <CheckCircle2 size={15} /> {msg}
          </p>
        )}

        {loading ? (
          <div className="auth-loading">
            <LoaderCircle className="spin-icon" size={26} />
          </div>
        ) : (
          <>
            {tab === 'overview' && (
              <section className="admin-overview">
                <div className="dashboard-cards">
                  {[
                    ['Total Registered Users', usersList.length, `${activeUsers} active · ${suspendedUsers} suspended`],
                    ['Active Societies', societies.length, `${societyApps.filter((a) => a.status === 'pending').length} pending application(s)`],
                    ['Role Change Requests', roleRequests.filter((r) => r.status === 'pending').length, `${roleRequests.length} total requests`],
                    ['Pending Properties', properties.filter((p) => p.approvalStatus === 'pending').length, `${properties.length} total properties`],
                    ['Agents & Applications', agentsList.length, `${agentApps.filter((a) => a.approvalStatus === 'pending').length} pending`],
                    ['Owners / Managers / Staff', `${totalOwners} / ${totalManagers} / ${totalStaff}`, `${totalTenants} tenants`],
                  ].map(([title, val, sub]) => (
                    <article key={title}>
                      <small className="dashboard-card__tag">{title}</small>
                      <h2 style={{ fontSize: 28, margin: '8px 0 6px' }}>{val}</h2>
                      <p>{sub}</p>
                    </article>
                  ))}
                </div>

                <div className="registered-list" style={{ marginTop: 22 }}>
                  <h2>Recent Platform Activities</h2>
                  {activityLogs.length === 0 ? (
                    <p className="muted-note">No activity logs recorded yet.</p>
                  ) : (
                    <div className="registered-cards">
                      {activityLogs.slice(0, 10).map((log) => (
                        <div key={log.id} className="registered-item">
                          <div className="registered-item__top">
                            <strong>{log.action}</strong>
                            <small>{fmtDate(log.createdAt)}</small>
                          </div>
                          <p className="registered-item__sub">{log.description}</p>
                          <small>{log.actorEmail || log.actorUid}</small>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            )}

            {tab === 'societies' && (
              <div style={{ display: 'grid', gap: 22 }}>
                <section className="registered-list">
                  <h2>Create New Society</h2>
                  <form className="listing-form" onSubmit={handleCreateSociety}>
                    <div className="profile-grid">
                      <label>
                        Society Name *
                        <input
                          required
                          value={newSocietyForm.name}
                          onChange={(e) => setNewSocietyForm({ ...newSocietyForm, name: e.target.value })}
                          placeholder="e.g. Malir Society"
                        />
                      </label>
                      <label>
                        Society Code *
                        <input
                          required
                          value={newSocietyForm.code}
                          onChange={(e) => setNewSocietyForm({ ...newSocietyForm, code: e.target.value })}
                          placeholder="e.g. MALIR-2026"
                        />
                      </label>
                      <label>
                        City *
                        <input
                          required
                          value={newSocietyForm.city}
                          onChange={(e) => setNewSocietyForm({ ...newSocietyForm, city: e.target.value })}
                        />
                      </label>
                      <label>
                        Address
                        <input
                          value={newSocietyForm.address}
                          onChange={(e) => setNewSocietyForm({ ...newSocietyForm, address: e.target.value })}
                        />
                      </label>
                      <label>
                        Contact Email
                        <input
                          type="email"
                          value={newSocietyForm.contactEmail}
                          onChange={(e) => setNewSocietyForm({ ...newSocietyForm, contactEmail: e.target.value })}
                        />
                      </label>
                      <label>
                        Contact Phone
                        <input
                          value={newSocietyForm.contactPhone}
                          onChange={(e) => setNewSocietyForm({ ...newSocietyForm, contactPhone: e.target.value })}
                        />
                      </label>
                    </div>
                    <button className="account-submit" disabled={actionBusy === 'create-society'}>
                      <PlusCircle size={16} /> Create Society
                    </button>
                  </form>
                </section>

                <section className="registered-list">
                  <h2>Society Registration Applications ({societyApps.length})</h2>
                  {societyApps.length === 0 ? (
                    <p className="muted-note">No society registration applications yet.</p>
                  ) : (
                    <div className="registered-cards">
                      {societyApps.map((app) => (
                        <article key={app.id} className="registered-item">
                          <div className="registered-item__top">
                            <span className="status-pill">{app.status || 'pending'}</span>
                            {app.status === 'pending' && (
                              <div className="row-actions">
                                <button
                                  type="button"
                                  className="profile-back-link"
                                  disabled={actionBusy === app.id}
                                  onClick={() => handleModerateSocietyApp(app, 'approved')}
                                >
                                  <Check size={12} /> Approve Society
                                </button>
                                <button
                                  type="button"
                                  className="profile-back-link"
                                  disabled={actionBusy === app.id}
                                  onClick={() => handleModerateSocietyApp(app, 'rejected')}
                                >
                                  <X size={12} /> Reject
                                </button>
                              </div>
                            )}
                          </div>
                          <h3>{app.societyName} ({app.city})</h3>
                          <p className="registered-item__sub">
                            Applicant: {app.applicantName} ({app.applicantEmail}) · Code: {app.generatedCode || app.preferredCode || 'Auto'}
                          </p>
                          <p className="registered-item__desc">{app.description}</p>
                        </article>
                      ))}
                    </div>
                  )}
                </section>

                <section className="registered-list">
                  <h2>Active Societies ({societies.length})</h2>
                  <div className="registered-cards">
                    {societies.map((s) => (
                      <article key={s.id} className="registered-item">
                        <div className="registered-item__top">
                          <span className="status-pill">{s.status || 'active'}</span>
                          <strong>Code: {s.code}</strong>
                        </div>
                        <h3>{s.name}</h3>
                        <p className="registered-item__sub">{s.city} · {s.address}</p>
                      </article>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {tab === 'role_requests' && (
              <section className="registered-list">
                <h2>Platform Role Change Requests ({roleRequests.length})</h2>
                {roleRequests.length === 0 ? (
                  <p className="muted-note">No role change requests submitted.</p>
                ) : (
                  <div className="registered-cards">
                    {roleRequests.map((r) => (
                      <article key={r.id} className="registered-item">
                        <div className="registered-item__top">
                          <span className="status-pill">{r.status}</span>
                          {r.status === 'pending' && (
                            <div className="row-actions">
                              <button
                                type="button"
                                className="profile-back-link"
                                disabled={actionBusy === r.id}
                                onClick={() => handleGlobalRoleRequest(r, 'approved')}
                              >
                                <Check size={12} /> Approve
                              </button>
                              <button
                                type="button"
                                className="profile-back-link"
                                disabled={actionBusy === r.id}
                                onClick={() => handleGlobalRoleRequest(r, 'rejected')}
                              >
                                <X size={12} /> Reject
                              </button>
                            </div>
                          )}
                        </div>
                        <h3>{r.userName} ({r.userEmail})</h3>
                        <p className="registered-item__sub">
                          {r.societyName || 'No Society'} · {ROLE_LABELS[r.currentRole] || r.currentRole} →{' '}
                          <strong>{ROLE_LABELS[r.requestedRole] || r.requestedRole}</strong>
                        </p>
                        <p className="registered-item__desc">{r.reason}</p>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            )}

            {tab === 'staff' && <StaffHiringPanel />}

            {tab === 'profile' && (
              <form className="profile-form" onSubmit={handleSaveAdminProfile}>
                <h2>Platform Admin Profile Settings</h2>
                <div className="profile-grid">
                  <label>
                    Full Name
                    <input
                      required
                      value={adminProfileForm.name}
                      onChange={(e) => setAdminProfileForm({ ...adminProfileForm, name: e.target.value })}
                    />
                  </label>
                  <label>
                    Email Address
                    <input value={user?.email || ''} disabled />
                  </label>
                  <label>
                    Phone Number
                    <input
                      value={adminProfileForm.phone}
                      onChange={(e) => setAdminProfileForm({ ...adminProfileForm, phone: e.target.value })}
                    />
                  </label>
                  <label>
                    City
                    <input
                      value={adminProfileForm.city}
                      onChange={(e) => setAdminProfileForm({ ...adminProfileForm, city: e.target.value })}
                    />
                  </label>
                  <label>
                    Address
                    <input
                      value={adminProfileForm.address}
                      onChange={(e) => setAdminProfileForm({ ...adminProfileForm, address: e.target.value })}
                    />
                  </label>
                </div>
                <button className="account-submit" disabled={actionBusy === 'admin-profile'}>
                  Save Admin Profile
                </button>
              </form>
            )}

            {tab === 'users' && (
              <section className="registered-list">
                <div className="registered-list__head">
                  <h2>User Management ({filteredUsers.length})</h2>
                </div>
                <div className="estavo-filter-bar">
                  <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
                    <Search size={15} style={{ position: 'absolute', left: 12, top: 13, opacity: 0.6 }} />
                    <input
                      style={{ paddingLeft: 34, width: '100%' }}
                      placeholder="Search by name or email..."
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                    />
                  </div>
                  <select value={userRoleFilter} onChange={(e) => setUserRoleFilter(e.target.value)}>
                    <option value="all">All Roles</option>
                    <option value="owner">Owner / Seller</option>
                    <option value="buyer">Buyer</option>
                    <option value="tenant">Tenant</option>
                    <option value="property_manager">Property Manager</option>
                    <option value="maintenance_staff">Maintenance Staff</option>
                    <option value="agent">Agent / Broker</option>
                    <option value="pion">Operations PION</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email &amp; Phone</th>
                        <th>Role &amp; Society</th>
                        <th>Portal Approval</th>
                        <th>Account</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map((u) => {
                        const suspended = u.accountStatus === 'suspended' || u.approvalStatus === 'suspended';
                        const approval = u.approvalStatus || 'pending';
                        return (
                          <tr key={u.id}>
                            <td><strong>{u.name || 'Unnamed'}</strong></td>
                            <td>
                              {u.email}
                              <br />
                              <small>{u.phone || 'No phone'}</small>
                            </td>
                            <td>
                              {ROLE_LABELS[u.role] || u.role || 'owner'}
                              <br />
                              <small>{u.societyVerified ? `Society: ${u.societyName || 'Malir'}` : 'Code Pending'}</small>
                            </td>
                            <td>
                              <span className={`status-pill status-pill--${approval}`}>
                                {approval}
                              </span>
                            </td>
                            <td>
                              <span className={`status-pill status-pill--${suspended ? 'suspended' : 'approved'}`}>
                                {suspended ? 'suspended' : 'active'}
                              </span>
                            </td>
                            <td className="row-actions">
                              <button
                                type="button"
                                className="profile-back-link"
                                onClick={() => setSelectedUser(u)}
                              >
                                Details
                              </button>
                              {approval !== 'approved' && (
                                <button
                                  type="button"
                                  className="profile-back-link"
                                  disabled={actionBusy === u.id}
                                  onClick={() => handleApproveUser(u, 'approved')}
                                >
                                  <Check size={12} /> Approve
                                </button>
                              )}
                              {approval !== 'rejected' && u.role !== 'admin' && u.role !== 'super_admin' && (
                                <button
                                  type="button"
                                  className="profile-back-link"
                                  disabled={actionBusy === u.id}
                                  onClick={() => handleApproveUser(u, 'rejected')}
                                >
                                  <X size={12} /> Reject
                                </button>
                              )}
                              {u.role !== 'admin' && u.role !== 'super_admin' && (
                                <button
                                  type="button"
                                  className="profile-back-link"
                                  disabled={actionBusy === u.id}
                                  onClick={() => handleHirePion(u)}
                                >
                                  {u.role === 'pion' ? 'Remove PION' : 'Hire as PION'}
                                </button>
                              )}
                              <button
                                type="button"
                                className="profile-back-link"
                                onClick={() => {
                                  setEditingUser(u);
                                  setUserEditForm({
                                    name: u.name || '',
                                    phone: u.phone || '',
                                    role: u.role || 'owner',
                                    city: u.city || '',
                                  });
                                }}
                              >
                                <Edit3 size={12} /> Edit
                              </button>
                              <button
                                type="button"
                                className="profile-back-link"
                                disabled={actionBusy === u.id}
                                onClick={() => handleToggleUserStatus(u)}
                              >
                                {suspended ? 'Activate' : 'Suspend'}
                              </button>
                              {u.id !== user?.uid && (
                                <button
                                  type="button"
                                  className="profile-back-link"
                                  disabled={actionBusy === u.id}
                                  onClick={() => handleDeleteUser(u)}
                                >
                                  <Trash2 size={12} />
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {tab === 'agents' && (
              <section className="registered-list">
                <div className="registered-list__head">
                  <div>
                    <h2>Agent &amp; Team Management ({filteredAgents.length})</h2>
                    <p className="muted-note">
                      Manage team agents, explicit roles, responsibilities, and account status.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="topbar-cta"
                    onClick={() => {
                      setEditingAgentId(null);
                      setShowAgentForm((v) => !v);
                    }}
                  >
                    <PlusCircle size={16} />
                    {showAgentForm ? 'Close Form' : 'Add Agent'}
                  </button>
                </div>

                <div className="estavo-filter-bar">
                  <input
                    style={{ flex: 1, minWidth: 220 }}
                    placeholder="Search agents by name, email, or role..."
                    value={agentSearch}
                    onChange={(e) => setAgentSearch(e.target.value)}
                  />
                  <select value={agentStatusFilter} onChange={(e) => setAgentStatusFilter(e.target.value)}>
                    <option value="all">All Statuses</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>

                {showAgentForm && (
                  <form className="listing-form" onSubmit={saveAgent} style={{ marginBottom: 20 }}>
                    <h3>{editingAgentId ? 'Edit Agent' : 'Add New Agent'}</h3>
                    <div className="profile-grid">
                      <label>
                        Full Name *
                        <input
                          required
                          value={agentForm.fullName}
                          onChange={(e) => setAgentForm({ ...agentForm, fullName: e.target.value })}
                        />
                      </label>
                      <label>
                        Email *
                        <input
                          type="email"
                          required
                          value={agentForm.email}
                          onChange={(e) => setAgentForm({ ...agentForm, email: e.target.value })}
                        />
                      </label>
                      <label>
                        Phone Number *
                        <input
                          required
                          value={agentForm.phone}
                          onChange={(e) => setAgentForm({ ...agentForm, phone: e.target.value })}
                        />
                      </label>
                      <label>
                        Agent Role
                        <select
                          value={agentForm.agentRole}
                          onChange={(e) => setAgentForm({ ...agentForm, agentRole: e.target.value })}
                        >
                          {AGENT_ROLES.map((r) => (
                            <option key={r} value={r}>{r}</option>
                          ))}
                        </select>
                      </label>
                      <label>
                        Account Status
                        <select
                          value={agentForm.accountStatus}
                          onChange={(e) => setAgentForm({ ...agentForm, accountStatus: e.target.value })}
                        >
                          <option value="active">Active</option>
                          <option value="inactive">Inactive</option>
                        </select>
                      </label>
                      <label>
                        Joining Date
                        <input
                          type="date"
                          value={agentForm.joiningDate}
                          onChange={(e) => setAgentForm({ ...agentForm, joiningDate: e.target.value })}
                        />
                      </label>
                      <label>
                        Profile Picture
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => setAgentPhotoFile(e.target.files?.[0] || null)}
                        />
                      </label>
                    </div>
                    <label>
                      Responsibilities
                      <textarea
                        rows={2}
                        value={agentForm.responsibilities}
                        onChange={(e) => setAgentForm({ ...agentForm, responsibilities: e.target.value })}
                        placeholder="Describe assigned regions or operational duties..."
                      />
                    </label>
                    <button className="account-submit" disabled={actionBusy === 'agent-form'}>
                      {actionBusy === 'agent-form' ? <LoaderCircle size={16} className="spin-icon" /> : null}
                      {editingAgentId ? 'Save Agent' : 'Create Agent'}
                    </button>
                  </form>
                )}

                <div className="registered-cards">
                  {filteredAgents.map((a) => {
                    const isActive = a.accountStatus === 'active' || a.approvalStatus === 'approved';
                    return (
                      <article key={a.id} className="registered-item">
                        <div className="registered-item__top">
                          <span className="status-pill">{isActive ? 'Active' : 'Inactive'}</span>
                          <div className="row-actions">
                            <button type="button" className="profile-back-link" onClick={() => setSelectedAgent(a)}>
                              Profile
                            </button>
                            <button
                              type="button"
                              className="profile-back-link"
                              onClick={() => {
                                setEditingAgentId(a.id);
                                setAgentForm({
                                  fullName: a.fullName || '',
                                  email: a.email || '',
                                  phone: a.phone || '',
                                  agentRole: a.agentRole || a.accountRole || 'Operations Agent',
                                  accountStatus: isActive ? 'active' : 'inactive',
                                  joiningDate: a.joiningDate || '',
                                  responsibilities: a.responsibilities || a.bio || '',
                                });
                                setShowAgentForm(true);
                              }}
                            >
                              <Edit3 size={12} /> Edit
                            </button>
                            <button type="button" className="profile-back-link" onClick={() => toggleAgentStatus(a)}>
                              {isActive ? 'Deactivate' : 'Activate'}
                            </button>
                            <button type="button" className="profile-back-link" onClick={() => removeAgent(a)}>
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </div>
                        <h3>{a.fullName}</h3>
                        <p className="registered-item__sub">
                          {a.agentRole || a.accountRole} · {a.email} · {a.phone}
                        </p>
                        {a.responsibilities && <p className="registered-item__desc">{a.responsibilities}</p>}
                      </article>
                    );
                  })}
                </div>
              </section>
            )}

            {tab === 'properties' && (
              <section className="registered-list">
                <div className="registered-list__head">
                  <h2>Property Listings ({filteredProperties.length})</h2>
                  <div className="marketplace-filters">
                    {['all', 'pending', 'approved', 'rejected'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        className={propFilter === st ? 'is-active' : ''}
                        onClick={() => setPropFilter(st)}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="registered-cards">
                  {filteredProperties.map((p) => (
                    <article key={p.id} className="registered-item">
                      <div className="registered-item__top">
                        <span className="status-pill">{p.approvalStatus || p.status || 'Active'}</span>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="profile-back-link"
                            disabled={actionBusy === p.id}
                            onClick={() => moderateProperty(p, 'approved')}
                          >
                            <Check size={13} /> Approve
                          </button>
                          <button
                            type="button"
                            className="profile-back-link"
                            disabled={actionBusy === p.id}
                            onClick={() => moderateProperty(p, 'rejected')}
                          >
                            <X size={13} /> Reject
                          </button>
                        </div>
                      </div>
                      <h3>{p.name || p.title}</h3>
                      <p className="registered-item__sub">
                        {p.propertyType} · {p.city} · Owner: {p.ownerName || p.ownerEmail}
                      </p>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {tab === 'buildings' && (
              <section className="registered-list">
                <h2>Registered Buildings ({buildings.length})</h2>
                <div className="registered-cards">
                  {buildings.map((b) => (
                    <article key={b.id} className="registered-item">
                      <h3>{b.name}</h3>
                      <p className="registered-item__sub">
                        {b.propertyName || b.city || ''} · Floors: {Array.isArray(b.floors) ? b.floors.join(', ') : b.totalFloors || 0}
                      </p>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {tab === 'logs' && (
              <div className="dashboard-workspace">
                <section className="registered-list">
                  <h2>System Audit Logs ({activityLogs.length})</h2>
                  <div className="registered-cards">
                    {activityLogs.map((log) => (
                      <article key={log.id} className="registered-item">
                        <div className="registered-item__top">
                          <strong>{log.action}</strong>
                          <small>{fmtDate(log.createdAt)}</small>
                        </div>
                        <p className="registered-item__sub">{log.description}</p>
                        <small>Actor: {log.actorEmail || log.actorUid} ({log.actorRole || 'user'})</small>
                      </article>
                    ))}
                  </div>
                </section>

                <section className="registered-list">
                  <h2>Support Messages &amp; Inquiries ({contactMessages.length + inquiries.length})</h2>
                  <div className="registered-cards">
                    {contactMessages.map((m) => (
                      <article key={m.id} className="registered-item">
                        <div className="registered-item__top">
                          <strong>{m.subject}</strong>
                          <small>{m.email}</small>
                        </div>
                        <p className="registered-item__desc">{m.message}</p>
                      </article>
                    ))}
                  </div>
                </section>
              </div>
            )}
          </>
        )}

        {/* Inspect User Modal */}
        {selectedUser && (
          <div className="estavo-modal-backdrop" role="dialog" aria-modal="true">
            <div className="estavo-modal">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0 }}>User Details</h3>
                <button type="button" className="profile-back-link" onClick={() => setSelectedUser(null)}>Close</button>
              </div>
              <p><strong>Name:</strong> {selectedUser.name || '—'}</p>
              <p><strong>Email:</strong> {selectedUser.email}</p>
              <p><strong>UID:</strong> {selectedUser.id}</p>
              <p><strong>Role:</strong> {ROLE_LABELS[selectedUser.role] || selectedUser.role || 'owner'}</p>
              <p><strong>Status:</strong> {selectedUser.accountStatus || 'active'}</p>
              <p><strong>Location:</strong> {[selectedUser.city, selectedUser.country].filter(Boolean).join(', ') || '—'}</p>
              <p><strong>Registered:</strong> {fmtDate(selectedUser.createdAt)} · <strong>Last Login:</strong> {fmtDate(selectedUser.lastLoginAt)}</p>
            </div>
          </div>
        )}

        {/* Edit User Modal */}
        {editingUser && (
          <div className="estavo-modal-backdrop" role="dialog" aria-modal="true">
            <form className="estavo-modal" onSubmit={handleSaveUserEdit}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0 }}>Edit User &amp; Role</h3>
                <button type="button" className="profile-back-link" onClick={() => setEditingUser(null)}>Close</button>
              </div>
              <label>
                Full Name
                <input value={userEditForm.name} onChange={(e) => setUserEditForm({ ...userEditForm, name: e.target.value })} />
              </label>
              <label>
                Phone
                <input value={userEditForm.phone} onChange={(e) => setUserEditForm({ ...userEditForm, phone: e.target.value })} />
              </label>
              <label>
                City
                <input value={userEditForm.city} onChange={(e) => setUserEditForm({ ...userEditForm, city: e.target.value })} />
              </label>
              <label>
                Assigned Role
                <select value={userEditForm.role} onChange={(e) => setUserEditForm({ ...userEditForm, role: e.target.value })}>
                  <option value="owner">Property Owner / Seller</option>
                  <option value="buyer">Buyer</option>
                  <option value="tenant">Tenant</option>
                  <option value="property_manager">Property Manager</option>
                  <option value="maintenance_staff">Maintenance Staff</option>
                  <option value="agent">Agent / Broker</option>
                  <option value="pion">Operations Operator (PION)</option>
                  <option value="admin">Administrator</option>
                </select>
              </label>
              <button className="account-submit" disabled={actionBusy === editingUser.id}>Save User</button>
            </form>
          </div>
        )}

        {/* Agent Profile Modal */}
        {selectedAgent && (
          <div className="estavo-modal-backdrop" role="dialog" aria-modal="true">
            <div className="estavo-modal">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0 }}>{selectedAgent.fullName}</h3>
                <button type="button" className="profile-back-link" onClick={() => setSelectedAgent(null)}>Close</button>
              </div>
              <p><strong>Role:</strong> {selectedAgent.agentRole || selectedAgent.accountRole}</p>
              <p><strong>Email:</strong> {selectedAgent.email} · <strong>Phone:</strong> {selectedAgent.phone}</p>
              <p><strong>Joining Date:</strong> {selectedAgent.joiningDate || '—'}</p>
              <p><strong>Responsibilities:</strong> {selectedAgent.responsibilities || '—'}</p>
            </div>
          </div>
        )}
    </AppShell>
  );
}

export default function AdminDashboardPage() {
  return (
    <AdminProtectedPage>
      <AdminDashboardContent />
    </AdminProtectedPage>
  );
}
