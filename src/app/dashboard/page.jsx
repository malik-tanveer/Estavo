'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import {
  addDoc,
  collection,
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
  ExternalLink,
  Home,
  LoaderCircle,
  LogOut,
  Mail,
  ShieldCheck,
  Star,
  Users,
  X,
} from 'lucide-react';
import SiteHeader from '../ui/SiteHeader';
import SiteFooter from '../ui/SiteFooter';
import AdminProtectedPage from '../ui/AdminProtectedPage';
import { useCurrentUser } from '../ui/AuthProvider';
import { auth, db } from '../../lib/firebase';

const ADMIN_TABS = [
  ['overview', 'Overview', Activity],
  ['users', 'Users', Users],
  ['properties', 'Properties', Home],
  ['agents', 'Agents & Brokers', BadgeCheck],
  ['buildings', 'Buildings', Building2],
  ['messages', 'Inquiries & Logs', Mail],
];

function AdminDashboardContent() {
  const { user } = useCurrentUser();
  const router = useRouter();
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  const [usersList, setUsersList] = useState([]);
  const [properties, setProperties] = useState([]);
  const [agentApps, setAgentApps] = useState([]);
  const [approvedAgents, setApprovedAgents] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [contactMessages, setContactMessages] = useState([]);
  const [adminLogs, setAdminLogs] = useState([]);

  const [propFilter, setPropFilter] = useState('all');
  const [selectedUser, setSelectedUser] = useState(null);
  const [actionBusy, setActionBusy] = useState('');

  const loadAll = useCallback(async () => {
    if (!db) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [u, p, aa, ag, b, inq, cm, logs] = await Promise.all([
        getDocs(collection(db, 'users')).catch(() => null),
        getDocs(query(collection(db, 'properties'), orderBy('createdAt', 'desc'))).catch(() => null),
        getDocs(collection(db, 'agentApplications')).catch(() => null),
        getDocs(collection(db, 'agents')).catch(() => null),
        getDocs(query(collection(db, 'buildings'), orderBy('createdAt', 'desc'))).catch(() => null),
        getDocs(query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'), limit(50))).catch(() => null),
        getDocs(query(collection(db, 'contactMessages'), orderBy('createdAt', 'desc'), limit(50))).catch(() => null),
        getDocs(query(collection(db, 'adminLogs'), orderBy('timestamp', 'desc'), limit(40))).catch(() => null),
      ]);

      setUsersList(u ? u.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
      setProperties(p ? p.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
      setAgentApps(aa ? aa.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
      setApprovedAgents(ag ? ag.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
      setBuildings(b ? b.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
      setInquiries(inq ? inq.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
      setContactMessages(cm ? cm.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
      setAdminLogs(logs ? logs.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const recordLog = async (action, targetCollection, targetId, previousStatus, newStatus, note = '') => {
    if (!db || !user) return;
    const entry = {
      adminUid: user.uid,
      action,
      targetCollection,
      targetId,
      previousStatus: previousStatus || '',
      newStatus: newStatus || '',
      note,
      timestamp: serverTimestamp(),
    };
    const ref = await addDoc(collection(db, 'adminLogs'), entry);
    setAdminLogs((prev) => [{ id: ref.id, ...entry }, ...prev]);
  };

  const moderateUser = async (target, field, newValue) => {
    setActionBusy(target.id);
    try {
      const prevVal = target[field] || '';
      await updateDoc(doc(db, 'users', target.id), {
        [field]: newValue,
        updatedAt: serverTimestamp(),
      });
      setUsersList((prev) => prev.map((u) => (u.id === target.id ? { ...u, [field]: newValue } : u)));
      await recordLog(`user_${field}`, 'users', target.id, prevVal, newValue);
    } finally {
      setActionBusy('');
    }
  };

  const moderateProperty = async (prop, newApproval, extras = {}) => {
    setActionBusy(prop.id);
    try {
      let reason = extras.rejectionReason ?? prop.rejectionReason ?? '';
      if (newApproval === 'rejected' || newApproval === 'changes_requested') {
        const input = window.prompt('Enter reason or requested changes for the owner:', reason || '');
        if (input === null) {
          setActionBusy('');
          return;
        }
        reason = input.trim();
      }
      const prevStatus = prop.approvalStatus || 'pending';
      const patch = {
        approvalStatus: newApproval,
        rejectionReason: reason,
        ...extras,
        updatedAt: serverTimestamp(),
      };
      await updateDoc(doc(db, 'properties', prop.id), patch);
      setProperties((prev) => prev.map((p) => (p.id === prop.id ? { ...p, ...patch } : p)));
      await recordLog('property_moderation', 'properties', prop.id, prevStatus, newApproval, reason);
    } finally {
      setActionBusy('');
    }
  };

  const toggleFeatured = async (prop) => {
    setActionBusy(prop.id);
    try {
      const next = !prop.featured;
      await updateDoc(doc(db, 'properties', prop.id), { featured: next, updatedAt: serverTimestamp() });
      setProperties((prev) => prev.map((p) => (p.id === prop.id ? { ...p, featured: next } : p)));
      await recordLog('property_featured', 'properties', prop.id, String(Boolean(prop.featured)), String(next));
    } finally {
      setActionBusy('');
    }
  };

  const moderateAgent = async (app, newStatus) => {
    setActionBusy(app.id);
    try {
      let adminNote = '';
      if (newStatus === 'rejected' || newStatus === 'changes_requested') {
        const input = window.prompt('Enter note for the applicant:', app.adminNote || '');
        if (input === null) {
          setActionBusy('');
          return;
        }
        adminNote = input.trim();
      }

      const prevStatus = app.approvalStatus || 'pending';
      await updateDoc(doc(db, 'agentApplications', app.id), {
        approvalStatus: newStatus,
        adminNote,
        updatedAt: serverTimestamp(),
      });

      const agentPayload = {
        uid: app.uid || app.id,
        fullName: app.fullName,
        email: app.email || '',
        phone: app.phone || '',
        photoURL: app.photoURL || '',
        accountRole: app.accountRole || 'Agent',
        title: app.title || 'Real Estate Consultant',
        agencyName: app.agencyName || '',
        location: app.location || '',
        experience: app.experience || '',
        areasOfOperation: app.areasOfOperation || '',
        bio: app.bio || '',
        approvalStatus: newStatus,
        updatedAt: serverTimestamp(),
        createdAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'agents', app.uid || app.id), agentPayload, { merge: true });

      await updateDoc(doc(db, 'users', app.uid || app.id), {
        approvalStatus: newStatus === 'approved' ? 'approved' : newStatus,
        verificationStatus: newStatus === 'approved' ? 'verified' : 'unverified',
        updatedAt: serverTimestamp(),
      }).catch(() => {});

      setAgentApps((prev) =>
        prev.map((a) => (a.id === app.id ? { ...a, approvalStatus: newStatus, adminNote } : a))
      );
      await recordLog('agent_moderation', 'agentApplications', app.id, prevStatus, newStatus, adminNote);
    } finally {
      setActionBusy('');
    }
  };

  const moderateBuilding = async (b, newStatus) => {
    setActionBusy(b.id);
    try {
      const prevStatus = b.approvalStatus || 'pending';
      await updateDoc(doc(db, 'buildings', b.id), {
        approvalStatus: newStatus,
        updatedAt: serverTimestamp(),
      });
      setBuildings((prev) => prev.map((x) => (x.id === b.id ? { ...x, approvalStatus: newStatus } : x)));
      await recordLog('building_moderation', 'buildings', b.id, prevStatus, newStatus);
    } finally {
      setActionBusy('');
    }
  };

  const handleLogout = async () => {
    if (auth) await signOut(auth);
    router.replace('/login');
  };

  const pendingProps = properties.filter((p) => p.approvalStatus === 'pending').length;
  const approvedProps = properties.filter((p) => p.approvalStatus === 'approved').length;
  const rejectedProps = properties.filter((p) => p.approvalStatus === 'rejected').length;
  const pendingAgents = agentApps.filter((a) => a.approvalStatus === 'pending').length;
  const activeAgents = approvedAgents.filter((a) => a.approvalStatus === 'approved').length;

  const filteredProperties = properties.filter(
    (p) => propFilter === 'all' || (p.approvalStatus || 'pending') === propFilter
  );

  return (
    <>
      <SiteHeader />
      <main className="dashboard-page">
        <div className="dashboard-welcome">
          <div>
            <p className="eyebrow eyebrow--dark">
              <span />
              PRIVATE ADMIN CONSOLE
            </p>
            <h1>ESTAVO Administration</h1>
            <p>
              Moderate property listings, verify agents &amp; brokers, manage building
              registrations, and audit platform activity.
            </p>
          </div>
          <div className="dashboard-controls">
            <Link href="/app" className="profile-edit">
              User Workspace
            </Link>
            <button onClick={handleLogout} className="logout-button">
              <LogOut size={16} /> Log out
            </button>
          </div>
        </div>

        <div className="workspace-tabs" role="tablist">
          {ADMIN_TABS.map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              className={`workspace-tab ${tab === id ? 'is-active' : ''}`}
              onClick={() => setTab(id)}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>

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
                    ['Total Users', usersList.length, 'Registered accounts'],
                    ['Total Listings', properties.length, `${approvedProps} approved · ${pendingProps} pending · ${rejectedProps} rejected`],
                    ['Agent Applications', agentApps.length, `${pendingAgents} pending · ${activeAgents} approved`],
                    ['Buildings & Inquiries', buildings.length, `${inquiries.length} inquiries · ${contactMessages.length} support msgs`],
                  ].map(([title, val, sub]) => (
                    <article key={title}>
                      <small className="dashboard-card__tag">{title}</small>
                      <h2 style={{ fontSize: 30, margin: '8px 0 6px' }}>{val}</h2>
                      <p>{sub}</p>
                    </article>
                  ))}
                </div>

                <div className="registered-list" style={{ marginTop: 22 }}>
                  <h2>Recent Admin Activity</h2>
                  {adminLogs.length === 0 ? (
                    <p className="muted-note">No moderation actions recorded yet.</p>
                  ) : (
                    <div className="registered-cards">
                      {adminLogs.slice(0, 8).map((log) => (
                        <div key={log.id} className="registered-item">
                          <div className="registered-item__top">
                            <strong>{log.action}</strong>
                            <small>
                              {log.targetCollection}/{log.targetId}
                            </small>
                          </div>
                          <p className="registered-item__sub">
                            {log.previousStatus} → {log.newStatus}
                            {log.note ? ` · ${log.note}` : ''}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            )}

            {tab === 'users' && (
              <section className="registered-list">
                <h2>Registered Users ({usersList.length})</h2>
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email &amp; Phone</th>
                        <th>Type</th>
                        <th>Profile</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {usersList.map((u) => (
                        <tr key={u.id}>
                          <td>
                            <strong>{u.name || 'Unnamed'}</strong>
                          </td>
                          <td>
                            {u.email}
                            <br />
                            <small>{u.phone || 'No phone'}</small>
                          </td>
                          <td>{u.accountType || '—'}</td>
                          <td>{u.profileComplete ? 'Complete' : 'Incomplete'}</td>
                          <td>
                            <span className={`status-pill status-pill--${u.approvalStatus || 'pending'}`}>
                              {u.approvalStatus || 'pending'}
                            </span>
                          </td>
                          <td className="row-actions">
                            <button
                              type="button"
                              className="profile-back-link"
                              onClick={() => setSelectedUser(u)}
                            >
                              Inspect
                            </button>
                            <button
                              type="button"
                              className="profile-back-link"
                              disabled={actionBusy === u.id}
                              onClick={() =>
                                moderateUser(
                                  u,
                                  'approvalStatus',
                                  u.approvalStatus === 'suspended' ? 'approved' : 'suspended'
                                )
                              }
                            >
                              {u.approvalStatus === 'suspended' ? 'Reactivate' : 'Suspend'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {selectedUser && (
                  <div className="registered-item" style={{ marginTop: 16 }}>
                    <div className="registered-item__top">
                      <h3>Inspecting: {selectedUser.name} ({selectedUser.email})</h3>
                      <button type="button" className="profile-back-link" onClick={() => setSelectedUser(null)}>
                        Close
                      </button>
                    </div>
                    <p className="registered-item__sub">
                      UID: {selectedUser.id} · City: {selectedUser.city || '—'} · Country: {selectedUser.country || '—'}
                    </p>
                    <p className="registered-item__sub">
                      Listings: {properties.filter((p) => p.ownerUid === selectedUser.id).length} ·
                      Buildings: {buildings.filter((b) => b.ownerUid === selectedUser.id).length}
                    </p>
                  </div>
                )}
              </section>
            )}

            {tab === 'properties' && (
              <section className="registered-list">
                <div className="registered-list__head">
                  <h2>Property Listings ({filteredProperties.length})</h2>
                  <div className="marketplace-filters">
                    {['all', 'pending', 'approved', 'rejected', 'changes_requested'].map((st) => (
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
                        <span className={`status-pill status-pill--${p.approvalStatus || 'pending'}`}>
                          {p.approvalStatus || 'pending'}
                        </span>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="profile-back-link"
                            disabled={actionBusy === p.id}
                            onClick={() => moderateProperty(p, 'approved', { status: 'published' })}
                          >
                            <Check size={13} /> Approve
                          </button>
                          <button
                            type="button"
                            className="profile-back-link"
                            disabled={actionBusy === p.id}
                            onClick={() => moderateProperty(p, 'changes_requested')}
                          >
                            Request Changes
                          </button>
                          <button
                            type="button"
                            className="profile-back-link"
                            disabled={actionBusy === p.id}
                            onClick={() => moderateProperty(p, 'rejected')}
                          >
                            <X size={13} /> Reject
                          </button>
                          <button
                            type="button"
                            className="profile-back-link"
                            disabled={actionBusy === p.id}
                            onClick={() => toggleFeatured(p)}
                          >
                            <Star size={13} fill={p.featured ? 'currentColor' : 'none'} />
                            {p.featured ? 'Featured' : 'Feature'}
                          </button>
                        </div>
                      </div>

                      <h3>{p.title}</h3>
                      <p className="registered-item__sub">
                        {p.purpose} · {p.propertyType} · {p.price} · {p.city} ({p.location})
                      </p>
                      <p className="registered-item__sub">
                        Owner: {p.ownerName || 'Member'} ({p.ownerEmail}) · Status: {p.status}
                      </p>
                      {p.images?.length > 0 && (
                        <div className="admin-thumbs">
                          {p.images.map((src, i) => (
                            <img key={src + i} src={src} alt="" />
                          ))}
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              </section>
            )}

            {tab === 'agents' && (
              <section className="registered-list">
                <h2>Agent &amp; Broker Applications ({agentApps.length})</h2>
                <div className="registered-cards">
                  {agentApps.map((app) => (
                    <article key={app.id} className="registered-item">
                      <div className="registered-item__top">
                        <span className={`status-pill status-pill--${app.approvalStatus || 'pending'}`}>
                          {app.approvalStatus || 'pending'}
                        </span>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="profile-back-link"
                            disabled={actionBusy === app.id}
                            onClick={() => moderateAgent(app, 'approved')}
                          >
                            <Check size={13} /> Approve {app.accountRole}
                          </button>
                          <button
                            type="button"
                            className="profile-back-link"
                            disabled={actionBusy === app.id}
                            onClick={() => moderateAgent(app, 'rejected')}
                          >
                            <X size={13} /> Reject
                          </button>
                          <button
                            type="button"
                            className="profile-back-link"
                            disabled={actionBusy === app.id}
                            onClick={() => moderateAgent(app, 'suspended')}
                          >
                            Suspend
                          </button>
                        </div>
                      </div>
                      <h3>{app.fullName} — {app.agencyName}</h3>
                      <p className="registered-item__sub">
                        {app.accountRole} · {app.location} · {app.email} · {app.phone}
                      </p>
                      <p className="registered-item__desc">{app.bio}</p>
                      {app.verificationDocUrl && (
                        <a
                          href={app.verificationDocUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-link"
                        >
                          <ExternalLink size={13} /> View Verification Document
                        </a>
                      )}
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
                      <div className="registered-item__top">
                        <span className={`status-pill status-pill--${b.approvalStatus || 'pending'}`}>
                          {b.approvalStatus || 'pending'}
                        </span>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="profile-back-link"
                            disabled={actionBusy === b.id}
                            onClick={() => moderateBuilding(b, 'approved')}
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            className="profile-back-link"
                            disabled={actionBusy === b.id}
                            onClick={() => moderateBuilding(b, 'rejected')}
                          >
                            Reject
                          </button>
                          <button
                            type="button"
                            className="profile-back-link"
                            disabled={actionBusy === b.id}
                            onClick={() => moderateBuilding(b, 'suspended')}
                          >
                            Suspend
                          </button>
                        </div>
                      </div>
                      <h3>{b.name}</h3>
                      <p className="registered-item__sub">
                        {b.buildingType} · {b.city} · {b.totalFloors} Floors · {b.totalUnits} Units
                      </p>
                      <p className="registered-item__sub">
                        Owner: {b.ownerName} ({b.ownerEmail})
                      </p>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {tab === 'messages' && (
              <div className="dashboard-workspace">
                <section className="registered-list">
                  <h2>Contact Support Messages ({contactMessages.length})</h2>
                  <div className="registered-cards">
                    {contactMessages.map((m) => (
                      <article key={m.id} className="registered-item">
                        <div className="registered-item__top">
                          <strong>{m.subject}</strong>
                          <small>{m.email}</small>
                        </div>
                        <p className="registered-item__sub">
                          {m.name} {m.phone ? `· ${m.phone}` : ''}
                        </p>
                        <p className="registered-item__desc">{m.message}</p>
                      </article>
                    ))}
                  </div>
                </section>

                <section className="registered-list">
                  <h2>Platform Inquiries ({inquiries.length})</h2>
                  <div className="registered-cards">
                    {inquiries.map((inq) => (
                      <article key={inq.id} className="registered-item">
                        <div className="registered-item__top">
                          <strong>{inq.propertyTitle || 'Agent Inquiry'}</strong>
                          <span className={`status-pill status-pill--${inq.status || 'new'}`}>
                            {inq.status || 'new'}
                          </span>
                        </div>
                        <p className="registered-item__sub">
                          From: {inq.senderName} ({inq.senderEmail})
                        </p>
                        <p className="registered-item__desc">{inq.message}</p>
                      </article>
                    ))}
                  </div>
                </section>
              </div>
            )}
          </>
        )}
      </main>
      <SiteFooter />
    </>
  );
}

export default function AdminDashboardPage() {
  return (
    <AdminProtectedPage>
      <AdminDashboardContent />
    </AdminProtectedPage>
  );
}
