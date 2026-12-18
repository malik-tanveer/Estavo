'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  Activity,
  BadgeCheck,
  BarChart3,
  Building2,
  Check,
  CheckCircle2,
  Home,
  LoaderCircle,
  RefreshCw,
  Settings,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import ProtectedPage from '../ui/ProtectedPage';
import { useCurrentUser } from '../ui/AuthProvider';
import { db } from '../../lib/firebase';
import { ROLE_LABELS, ROLES } from '../../lib/rbac';
import { logActivity } from '../../lib/activityLog';
import AppShell from '../ui/workspace/AppShell';
import StaffHiringPanel from '../ui/workspace/StaffHiringPanel';
import ReportsAnalyticsPanel from '../ui/workspace/ReportsAnalyticsPanel';

const SOCIETY_ADMIN_TABS = [
  { id: 'overview', label: 'Society Overview', Icon: Activity },
  { id: 'members', label: 'Members & Approvals', Icon: Users },
  { id: 'roles', label: 'Role Requests', Icon: RefreshCw },
  { id: 'properties', label: 'Property Approvals', Icon: Home },
  { id: 'agents', label: 'Agent Applications', Icon: BadgeCheck },
  { id: 'staff', label: 'Staff & Team', Icon: UserCheck },
  { id: 'buildings', label: 'Buildings', Icon: Building2 },
  { id: 'reports', label: 'Reports', Icon: BarChart3 },
  { id: 'settings', label: 'Society Settings', Icon: Settings },
];

function SocietyAdminContent() {
  const { user, profile } = useCurrentUser();
  const societyId = profile?.societyId || '';
  const societyName = profile?.societyName || 'Society';

  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [society, setSociety] = useState(null);
  const [members, setMembers] = useState([]);
  const [roleRequests, setRoleRequests] = useState([]);
  const [properties, setProperties] = useState([]);
  const [agentApps, setAgentApps] = useState([]);
  const [buildings, setBuildings] = useState([]);

  const [settingsForm, setSettingsForm] = useState({
    name: '',
    address: '',
    city: '',
    contactEmail: '',
    contactPhone: '',
    description: '',
  });
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const loadAll = useCallback(async () => {
    if (!db || !societyId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [sSnap, mSnap, rSnap, pSnap, aSnap, bSnap] = await Promise.all([
        getDoc(doc(db, 'societies', societyId)).catch(() => null),
        getDocs(query(collection(db, 'users'), where('societyId', '==', societyId))).catch(() => null),
        getDocs(query(collection(db, 'role_change_requests'), where('societyId', '==', societyId))).catch(() => null),
        getDocs(query(collection(db, 'properties'), where('societyId', '==', societyId))).catch(() => null),
        getDocs(query(collection(db, 'agentApplications'), where('societyId', '==', societyId))).catch(() => null),
        getDocs(query(collection(db, 'buildings'), where('societyId', '==', societyId))).catch(() => null),
      ]);

      if (sSnap?.exists()) {
        const sd = { id: sSnap.id, ...sSnap.data() };
        setSociety(sd);
        setSettingsForm({
          name: sd.name || '',
          address: sd.address || '',
          city: sd.city || '',
          contactEmail: sd.contactEmail || '',
          contactPhone: sd.contactPhone || '',
          description: sd.description || '',
        });
      }
      setMembers(mSnap ? mSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
      setRoleRequests(rSnap ? rSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
      setProperties(pSnap ? pSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
      setAgentApps(aSnap ? aSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
      setBuildings(bSnap ? bSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
    } finally {
      setLoading(false);
    }
  }, [societyId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const approveMember = async (member, status) => {
    setBusy(member.id);
    setErr('');
    setMsg('');
    try {
      await updateDoc(doc(db, 'users', member.id), {
        approvalStatus: status,
        updatedAt: serverTimestamp(),
      });
      await setDoc(
        doc(db, 'society_memberships', `${societyId}_${member.id}`),
        {
          status,
          reviewedBy: user.uid,
          reviewedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      ).catch(() => {});
      await addDoc(collection(db, 'notifications'), {
        recipientUid: member.id,
        title: `Society Membership ${status === 'approved' ? 'Approved' : 'Updated'}`,
        message: `Your membership in ${societyName} is now ${status}.`,
        type: 'membership',
        linkTab: 'overview',
        read: false,
        createdAt: serverTimestamp(),
      }).catch(() => {});
      setMsg(`Member ${member.name || member.email} marked ${status}.`);
      await loadAll();
    } catch (error) {
      setErr(error.message || 'Could not update member.');
    } finally {
      setBusy('');
    }
  };

  const handleRoleRequest = async (req, nextStatus) => {
    setBusy(req.id);
    setErr('');
    setMsg('');
    try {
      let reason = '';
      if (nextStatus === 'rejected') {
        reason = window.prompt('Enter rejection reason (optional):', '') || '';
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
            ? `Your role in ${societyName} has been updated to ${ROLE_LABELS[req.requestedRole] || req.requestedRole}.`
            : `Your request for ${ROLE_LABELS[req.requestedRole] || req.requestedRole} was rejected.${reason ? ` Reason: ${reason}` : ''}`,
        type: 'role',
        linkTab: 'overview',
        read: false,
        createdAt: serverTimestamp(),
      }).catch(() => {});

      await logActivity({
        actorUid: user.uid,
        actorName: profile?.name || '',
        actorEmail: user.email || '',
        actorRole: 'society_admin',
        societyId,
        action: `Role Request ${nextStatus}`,
        targetType: 'role_change_requests',
        targetId: req.id,
        description: `${req.userName} (${req.currentRole} -> ${req.requestedRole})`,
      });

      setMsg(`Role request ${nextStatus}.`);
      await loadAll();
    } catch (error) {
      setErr(error.message || 'Could not process role request.');
    } finally {
      setBusy('');
    }
  };

  const moderateProperty = async (prop, nextApproval) => {
    setBusy(prop.id);
    setErr('');
    try {
      await updateDoc(doc(db, 'properties', prop.id), {
        approvalStatus: nextApproval,
        status: nextApproval === 'approved' ? 'Published' : nextApproval === 'rejected' ? 'Rejected' : 'Changes Requested',
        reviewedBy: user.uid,
        reviewedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      if (prop.ownerUid) {
        await addDoc(collection(db, 'notifications'), {
          recipientUid: prop.ownerUid,
          title: `Property ${nextApproval === 'approved' ? 'Approved' : 'Updated'}`,
          message: `Your property "${prop.name || prop.title}" status is now ${nextApproval}.`,
          type: 'property',
          linkTab: 'properties',
          read: false,
          createdAt: serverTimestamp(),
        }).catch(() => {});
      }
      setMsg(`Property marked ${nextApproval}.`);
      await loadAll();
    } finally {
      setBusy('');
    }
  };

  const moderateAgent = async (app, nextStatus) => {
    setBusy(app.id);
    try {
      await updateDoc(doc(db, 'agentApplications', app.id), {
        approvalStatus: nextStatus,
        reviewedBy: user.uid,
        reviewedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      if (app.uid) {
        await setDoc(
          doc(db, 'agents', app.uid),
          {
            uid: app.uid,
            fullName: app.fullName,
            email: app.email,
            phone: app.phone,
            societyId,
            societyName,
            approvalStatus: nextStatus,
            accountStatus: nextStatus === 'approved' ? 'active' : 'suspended',
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
        if (nextStatus === 'approved') {
          await updateDoc(doc(db, 'users', app.uid), {
            role: 'agent',
            approvalStatus: 'approved',
            updatedAt: serverTimestamp(),
          }).catch(() => {});
        }
      }
      setMsg(`Agent application ${nextStatus}.`);
      await loadAll();
    } finally {
      setBusy('');
    }
  };

  const saveSocietySettings = async (e) => {
    e.preventDefault();
    if (!db || !societyId) return;
    setBusy('settings');
    setErr('');
    setMsg('');
    try {
      await updateDoc(doc(db, 'societies', societyId), {
        name: settingsForm.name.trim(),
        address: settingsForm.address.trim(),
        city: settingsForm.city.trim(),
        contactEmail: settingsForm.contactEmail.trim(),
        contactPhone: settingsForm.contactPhone.trim(),
        description: settingsForm.description.trim(),
        updatedAt: serverTimestamp(),
      });
      setMsg('Society settings saved.');
      await loadAll();
    } catch (error) {
      setErr(error.message || 'Could not save society settings.');
    } finally {
      setBusy('');
    }
  };

  const currentTab = SOCIETY_ADMIN_TABS.find((t) => t.id === tab);

  if (!societyId) {
    return (
      <AppShell title="Society Admin" navItems={SOCIETY_ADMIN_TABS} activeTab={tab} onSelectTab={setTab} onRefresh={loadAll}>
        <div className="empty-state">
          <Building2 size={30} />
          <h3>No Society Assigned</h3>
          <p>Your account is not linked to an active Society yet.</p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      title={`${societyName} · ${currentTab?.label || 'Admin'}`}
      navItems={SOCIETY_ADMIN_TABS}
      activeTab={tab}
      onSelectTab={setTab}
      onRefresh={loadAll}
    >
      <div className="estavo-hero-banner" style={{ marginBottom: 22 }}>
        <div>
          <span className="estavo-hero-banner__tag">
            SOCIETY ADMIN · CODE: {society?.code || profile?.societyCode || 'ACTIVE'}
          </span>
          <h1>{societyName} Administration</h1>
          <p>Manage members, role approvals, property listings, agents, and staff strictly within {societyName}.</p>
        </div>
      </div>

      {err && <p className="auth-error">{err}</p>}
      {msg && (
        <p className="listing-sent" style={{ marginBottom: 14 }}>
          <CheckCircle2 size={15} /> {msg}
        </p>
      )}

      {loading ? (
        <div className="auth-loading"><LoaderCircle className="spin-icon" size={26} /></div>
      ) : (
        <>
          {tab === 'overview' && (
            <div className="dashboard-cards">
              <article onClick={() => setTab('members')} style={{ cursor: 'pointer' }}>
                <small className="dashboard-card__tag">Society Members</small>
                <h2 style={{ fontSize: 28, margin: '8px 0 6px' }}>{members.length}</h2>
                <p>{members.filter((m) => m.approvalStatus === 'pending').length} pending approval</p>
              </article>
              <article onClick={() => setTab('roles')} style={{ cursor: 'pointer' }}>
                <small className="dashboard-card__tag">Role Change Requests</small>
                <h2 style={{ fontSize: 28, margin: '8px 0 6px' }}>{roleRequests.filter((r) => r.status === 'pending').length}</h2>
                <p>{roleRequests.length} total requests</p>
              </article>
              <article onClick={() => setTab('properties')} style={{ cursor: 'pointer' }}>
                <small className="dashboard-card__tag">Property Approvals</small>
                <h2 style={{ fontSize: 28, margin: '8px 0 6px' }}>{properties.filter((p) => p.approvalStatus === 'pending').length}</h2>
                <p>{properties.length} society properties</p>
              </article>
              <article onClick={() => setTab('agents')} style={{ cursor: 'pointer' }}>
                <small className="dashboard-card__tag">Agent Applications</small>
                <h2 style={{ fontSize: 28, margin: '8px 0 6px' }}>{agentApps.filter((a) => a.approvalStatus === 'pending').length}</h2>
                <p>{agentApps.length} total applications</p>
              </article>
            </div>
          )}

          {tab === 'members' && (
            <section className="registered-list">
              <h2>Society Members ({members.length})</h2>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email &amp; Phone</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {members.map((m) => (
                      <tr key={m.id}>
                        <td><strong>{m.name || 'Unnamed'}</strong></td>
                        <td>{m.email}<br /><small>{m.phone || '—'}</small></td>
                        <td>{ROLE_LABELS[m.role] || m.role}</td>
                        <td><span className="status-pill">{m.approvalStatus || 'pending'}</span></td>
                        <td className="row-actions">
                          {m.approvalStatus !== 'approved' && (
                            <button
                              type="button"
                              className="profile-back-link"
                              disabled={busy === m.id}
                              onClick={() => approveMember(m, 'approved')}
                            >
                              <Check size={12} /> Approve
                            </button>
                          )}
                          {m.approvalStatus !== 'rejected' && m.id !== user?.uid && (
                            <button
                              type="button"
                              className="profile-back-link"
                              disabled={busy === m.id}
                              onClick={() => approveMember(m, 'rejected')}
                            >
                              <X size={12} /> Reject
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {tab === 'roles' && (
            <section className="registered-list">
              <h2>Society Role Change Requests ({roleRequests.length})</h2>
              {roleRequests.length === 0 ? (
                <p className="muted-note">No role change requests in {societyName}.</p>
              ) : (
                <div className="registered-cards">
                  {roleRequests.map((r) => (
                    <article key={r.id} className="registered-item">
                      <div className="registered-item__top">
                        <span className="status-pill">{r.status}</span>
                        {r.status === 'pending' && (
                          <div className="row-actions">
                            <button type="button" className="profile-back-link" disabled={busy === r.id} onClick={() => handleRoleRequest(r, 'approved')}>
                              <Check size={12} /> Approve
                            </button>
                            <button type="button" className="profile-back-link" disabled={busy === r.id} onClick={() => handleRoleRequest(r, 'rejected')}>
                              <X size={12} /> Reject
                            </button>
                          </div>
                        )}
                      </div>
                      <h3>{r.userName} ({r.userEmail})</h3>
                      <p className="registered-item__sub">
                        {ROLE_LABELS[r.currentRole] || r.currentRole} → <strong>{ROLE_LABELS[r.requestedRole] || r.requestedRole}</strong>
                      </p>
                      <p className="registered-item__desc">{r.reason}</p>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {tab === 'properties' && (
            <section className="registered-list">
              <h2>Society Property Approvals ({properties.length})</h2>
              <div className="registered-cards">
                {properties.map((p) => (
                  <article key={p.id} className="registered-item">
                    <div className="registered-item__top">
                      <span className="status-pill">{p.approvalStatus || 'pending'}</span>
                      <div className="row-actions">
                        <button type="button" className="profile-back-link" disabled={busy === p.id} onClick={() => moderateProperty(p, 'approved')}>
                          <Check size={12} /> Approve
                        </button>
                        <button type="button" className="profile-back-link" disabled={busy === p.id} onClick={() => moderateProperty(p, 'rejected')}>
                          <X size={12} /> Reject
                        </button>
                      </div>
                    </div>
                    <h3>{p.name || p.title}</h3>
                    <p className="registered-item__sub">{p.propertyType} · {p.purpose || 'Rent'} · Owner: {p.ownerName || p.ownerEmail}</p>
                  </article>
                ))}
              </div>
            </section>
          )}

          {tab === 'agents' && (
            <section className="registered-list">
              <h2>Society Agent Applications ({agentApps.length})</h2>
              <div className="registered-cards">
                {agentApps.map((a) => (
                  <article key={a.id} className="registered-item">
                    <div className="registered-item__top">
                      <span className="status-pill">{a.approvalStatus || 'pending'}</span>
                      <div className="row-actions">
                        <button type="button" className="profile-back-link" disabled={busy === a.id} onClick={() => moderateAgent(a, 'approved')}>
                          <Check size={12} /> Approve
                        </button>
                        <button type="button" className="profile-back-link" disabled={busy === a.id} onClick={() => moderateAgent(a, 'rejected')}>
                          <X size={12} /> Reject
                        </button>
                      </div>
                    </div>
                    <h3>{a.fullName} {a.agencyName ? `— ${a.agencyName}` : ''}</h3>
                    <p className="registered-item__sub">{a.email} · {a.phone} · Exp: {a.experience}</p>
                  </article>
                ))}
              </div>
            </section>
          )}

          {tab === 'staff' && <StaffHiringPanel societyId={societyId} societyName={societyName} />}

          {tab === 'buildings' && (
            <section className="registered-list">
              <h2>Society Buildings ({buildings.length})</h2>
              <div className="registered-cards">
                {buildings.map((b) => (
                  <article key={b.id} className="registered-item">
                    <h3>{b.name}</h3>
                    <p className="registered-item__sub">{b.propertyName} · Floors: {Array.isArray(b.floors) ? b.floors.join(', ') : b.totalFloors || 0}</p>
                  </article>
                ))}
              </div>
            </section>
          )}

          {tab === 'reports' && <ReportsAnalyticsPanel />}

          {tab === 'settings' && (
            <form className="profile-form" onSubmit={saveSocietySettings}>
              <h2>Society Settings</h2>
              <div className="profile-grid">
                <label>
                  Society Name
                  <input value={settingsForm.name} onChange={(e) => setSettingsForm({ ...settingsForm, name: e.target.value })} />
                </label>
                <label>
                  Society Code (Read-Only)
                  <input value={society?.code || ''} disabled />
                </label>
                <label>
                  City
                  <input value={settingsForm.city} onChange={(e) => setSettingsForm({ ...settingsForm, city: e.target.value })} />
                </label>
                <label>
                  Address
                  <input value={settingsForm.address} onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })} />
                </label>
                <label>
                  Contact Email
                  <input value={settingsForm.contactEmail} onChange={(e) => setSettingsForm({ ...settingsForm, contactEmail: e.target.value })} />
                </label>
                <label>
                  Contact Phone
                  <input value={settingsForm.contactPhone} onChange={(e) => setSettingsForm({ ...settingsForm, contactPhone: e.target.value })} />
                </label>
              </div>
              <label>
                Description
                <textarea rows={3} value={settingsForm.description} onChange={(e) => setSettingsForm({ ...settingsForm, description: e.target.value })} />
              </label>
              <button className="account-submit" disabled={busy === 'settings'}>Save Society Settings</button>
            </form>
          )}
        </>
      )}
    </AppShell>
  );
}

export default function SocietyAdminPage() {
  return (
    <ProtectedPage allowedRoles={[ROLES.SOCIETY_ADMIN, ROLES.ADMIN, ROLES.SUPER_ADMIN, ROLES.PION]}>
      <SocietyAdminContent />
    </ProtectedPage>
  );
}
