'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { CheckCircle2, LoaderCircle, PlusCircle, Trash2, UserCheck } from 'lucide-react';
import { db } from '../../../lib/firebase';
import { logActivity } from '../../../lib/activityLog';
import { useCurrentUser } from '../../ui/AuthProvider';

const STAFF_ROLES = [
  { value: 'property_manager', label: 'Property Manager' },
  { value: 'agent', label: 'Property Agent' },
  { value: 'maintenance_staff', label: 'Maintenance Staff' },
];

export default function StaffHiringPanel({ societyId = '', societyName = '' }) {
  const { user, profile } = useCurrentUser();
  const [loading, setLoading] = useState(true);
  const [assignments, setAssignments] = useState([]);
  const [members, setMembers] = useState([]);
  const [properties, setProperties] = useState([]);
  const [buildings, setBuildings] = useState([]);

  const [form, setForm] = useState({
    staffUid: '',
    staffRole: 'property_manager',
    propertyId: '',
    buildingId: '',
    responsibilities: '',
    status: 'active',
  });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const loadAll = useCallback(async () => {
    if (!db) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const qAssign = societyId
        ? query(collection(db, 'staff_assignments'), where('societyId', '==', societyId))
        : query(collection(db, 'staff_assignments'), orderBy('createdAt', 'desc'));
      const qUsers = societyId
        ? query(collection(db, 'users'), where('societyId', '==', societyId))
        : collection(db, 'users');
      const qProps = societyId
        ? query(collection(db, 'properties'), where('societyId', '==', societyId))
        : collection(db, 'properties');
      const qBldgs = societyId
        ? query(collection(db, 'buildings'), where('societyId', '==', societyId))
        : collection(db, 'buildings');

      const [aSnap, uSnap, pSnap, bSnap] = await Promise.all([
        getDocs(qAssign).catch(() => null),
        getDocs(qUsers).catch(() => null),
        getDocs(qProps).catch(() => null),
        getDocs(qBldgs).catch(() => null),
      ]);

      setAssignments(aSnap ? aSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
      setMembers(uSnap ? uSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
      setProperties(pSnap ? pSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
      setBuildings(bSnap ? bSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
    } finally {
      setLoading(false);
    }
  }, [societyId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleHireAndAssign = async (e) => {
    e.preventDefault();
    if (!db || !user) return;
    setBusy(true);
    setErr('');
    setMsg('');
    try {
      const member = members.find((m) => m.id === form.staffUid);
      if (!member) throw new Error('Select a registered user to hire/assign.');
      const prop = properties.find((p) => p.id === form.propertyId);
      const bldg = buildings.find((b) => b.id === form.buildingId);

      // Update user role & approval
      await updateDoc(doc(db, 'users', member.id), {
        role: form.staffRole,
        approvalStatus: 'approved',
        societyVerified: true,
        ...(societyId ? { societyId, societyName } : {}),
        updatedAt: serverTimestamp(),
      });

      // Create staff assignment
      const ref = await addDoc(collection(db, 'staff_assignments'), {
        societyId: societyId || member.societyId || '',
        societyName: societyName || member.societyName || '',
        staffUid: member.id,
        staffName: member.name || member.email,
        staffEmail: member.email || '',
        staffRole: form.staffRole,
        propertyId: prop?.id || '',
        propertyName: prop?.name || prop?.title || 'All Society Properties',
        buildingId: bldg?.id || '',
        buildingName: bldg?.name || '',
        responsibilities: form.responsibilities.trim(),
        status: form.status,
        assignedByUid: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // If assigning to a property as manager, add to property's managerUids
      if (prop && form.staffRole === 'property_manager') {
        const nextMgrs = Array.from(new Set([...(prop.managerUids || []), member.id]));
        await updateDoc(doc(db, 'properties', prop.id), { managerUids: nextMgrs }).catch(() => {});
      }

      await addDoc(collection(db, 'notifications'), {
        recipientUid: member.id,
        title: 'Staff Role & Assignment Updated',
        message: `You have been assigned as ${form.staffRole.replace('_', ' ')} for ${prop?.name || societyName || 'ESTAVO'}.`,
        type: 'staff',
        linkTab: 'overview',
        read: false,
        createdAt: serverTimestamp(),
      }).catch(() => {});

      await logActivity({
        actorUid: user.uid,
        actorName: profile?.name || user.displayName || '',
        actorEmail: user.email || '',
        actorRole: profile?.role || 'admin',
        action: 'Staff Hired & Assigned',
        targetType: 'staff_assignments',
        targetId: ref.id,
        description: `Assigned ${member.name || member.email} as ${form.staffRole}`,
      });

      setForm({
        staffUid: '',
        staffRole: 'property_manager',
        propertyId: '',
        buildingId: '',
        responsibilities: '',
        status: 'active',
      });
      setMsg(`Hired & assigned ${member.name || member.email} successfully.`);
      await loadAll();
    } catch (error) {
      setErr(error.message || 'Could not assign staff member.');
    } finally {
      setBusy(false);
    }
  };

  const toggleAssignmentStatus = async (item) => {
    const next = item.status === 'active' ? 'suspended' : 'active';
    await updateDoc(doc(db, 'staff_assignments', item.id), {
      status: next,
      updatedAt: serverTimestamp(),
    });
    await loadAll();
  };

  const removeAssignment = async (id) => {
    if (!window.confirm('Remove this staff assignment?')) return;
    await deleteDoc(doc(db, 'staff_assignments', id));
    await loadAll();
  };

  const roleLabel = (role) => STAFF_ROLES.find((item) => item.value === role)?.label || role;

  if (loading) {
    return (
      <div className="auth-loading" aria-label="Loading staff assignments">
        <LoaderCircle className="spin-icon" size={24} />
      </div>
    );
  }

  return (
    <section className="registered-list staff-hiring-panel">
      <div className="staff-panel-heading">
        <div>
          <h2><UserCheck size={20} /> Staff Hiring &amp; Team Assignments <span>({assignments.length})</span></h2>
          <p className="muted-note">
            Add a registered user to the team, choose their role, and optionally limit their assignment to a property or building.
          </p>
        </div>
      </div>

      {err && <p className="auth-error" role="alert">{err}</p>}
      {msg && (
        <p className="listing-sent staff-feedback" role="status">
          <CheckCircle2 size={16} /> {msg}
        </p>
      )}

      <form className="listing-form staff-hire-form" onSubmit={handleHireAndAssign}>
        <div className="staff-form-heading">
          <div>
            <h3>Hire / Assign Team Member</h3>
            <p>Fields marked * are required.</p>
          </div>
        </div>

        <div className="profile-grid staff-form-grid">
          <label className="staff-field" htmlFor="staff-user">
            <span className="staff-field-label">Select User <b aria-hidden="true">*</b></span>
            <select
              id="staff-user"
              required
              value={form.staffUid}
              onChange={(e) => setForm({ ...form, staffUid: e.target.value })}
            >
              <option value="">Choose a registered user</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name || 'Unnamed'} ({m.email || 'No email'}) — {m.role || 'owner'}
                </option>
              ))}
            </select>
          </label>

          <label className="staff-field" htmlFor="staff-role">
            <span className="staff-field-label">Staff Role <b aria-hidden="true">*</b></span>
            <select
              id="staff-role"
              required
              value={form.staffRole}
              onChange={(e) => setForm({ ...form, staffRole: e.target.value })}
            >
              {STAFF_ROLES.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </label>

          <label className="staff-field" htmlFor="staff-property">
            <span className="staff-field-label">Assign Property <em>(optional)</em></span>
            <select
              id="staff-property"
              value={form.propertyId}
              onChange={(e) => setForm({ ...form, propertyId: e.target.value, buildingId: '' })}
            >
              <option value="">All society properties</option>
              {properties.map((p) => (
                <option key={p.id} value={p.id}>{p.name || p.title || 'Unnamed property'}</option>
              ))}
            </select>
          </label>

          <label className="staff-field" htmlFor="staff-building">
            <span className="staff-field-label">Assign Building <em>(optional)</em></span>
            <select
              id="staff-building"
              value={form.buildingId}
              onChange={(e) => setForm({ ...form, buildingId: e.target.value })}
            >
              <option value="">All buildings</option>
              {buildings
                .filter((b) => !form.propertyId || b.propertyId === form.propertyId)
                .map((b) => (
                  <option key={b.id} value={b.id}>{b.name || 'Unnamed building'}</option>
                ))}
            </select>
          </label>
        </div>

        <label className="staff-field staff-responsibilities" htmlFor="staff-responsibilities">
          <span className="staff-field-label">Responsibilities &amp; Permissions Scope <em>(optional)</em></span>
          <textarea
            id="staff-responsibilities"
            rows={3}
            value={form.responsibilities}
            onChange={(e) => setForm({ ...form, responsibilities: e.target.value })}
            placeholder="Example: Manage Block A rent collection and maintenance tickets"
          />
        </label>

        <div className="staff-form-actions">
          <button className="account-submit" disabled={busy || members.length === 0}>
            {busy ? <LoaderCircle size={16} className="spin-icon" /> : <PlusCircle size={16} />}
            {busy ? 'Assigning…' : 'Hire & Assign Staff'}
          </button>
          {members.length === 0 && <span>No registered users are available to assign.</span>}
        </div>
      </form>

      <div className="staff-assignment-section">
        <div className="staff-list-heading">
          <h3>Current Assignments</h3>
          <span>{assignments.length} total</span>
        </div>

        {assignments.length === 0 ? (
          <div className="staff-empty-state">
            <UserCheck size={28} />
            <strong>No staff assignments yet</strong>
            <p>Use the form above to hire and assign the first team member.</p>
          </div>
        ) : (
          <div className="registered-cards staff-assignment-cards">
            {assignments.map((a) => {
              const active = (a.status || 'active') === 'active';
              return (
                <article key={a.id} className="registered-item staff-assignment-card">
                  <div className="registered-item__top">
                    <span className={`status-pill ${active ? 'status-pill--active' : 'status-pill--suspended'}`}>
                      {active ? 'Active' : 'Suspended'}
                    </span>
                    <div className="row-actions">
                      <button
                        type="button"
                        className="profile-back-link"
                        onClick={() => toggleAssignmentStatus(a)}
                      >
                        {active ? 'Suspend' : 'Activate'}
                      </button>
                      <button
                        type="button"
                        className="profile-back-link staff-remove-action"
                        onClick={() => removeAssignment(a.id)}
                      >
                        <Trash2 size={12} /> Remove
                      </button>
                    </div>
                  </div>
                  <h3>{a.staffName}</h3>
                  <p className="staff-role-label">{roleLabel(a.staffRole)}</p>
                  <p className="registered-item__sub">
                    {a.propertyName || 'All Society Properties'}{a.buildingName ? ` · ${a.buildingName}` : ''}
                  </p>
                  {a.staffEmail && <p className="staff-email">{a.staffEmail}</p>}
                  {a.responsibilities && <p className="registered-item__desc staff-responsibility-copy">{a.responsibilities}</p>}
                </article>
              );
            })}
          </div>
        )}
      </div>

      <style>{`
        .staff-hiring-panel { gap: 18px; }
        .staff-panel-heading h2 { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
        .staff-panel-heading h2 span { font-size: .85rem; opacity: .72; }
        .staff-panel-heading .muted-note { margin: 6px 0 0; }
        .staff-feedback { display: flex; align-items: center; gap: 8px; }
        .staff-hire-form { padding: 20px !important; }
        .staff-form-heading h3 { margin: 0 0 3px; }
        .staff-form-heading p { margin: 0 0 14px; color: var(--muted, #667085); font-size: .82rem; }
        .staff-form-grid { align-items: start; gap: 16px 18px; }
        .staff-hire-form .staff-field { display: flex; flex-direction: column; gap: 7px; min-width: 0; }
        .staff-hire-form .staff-field-label { color: #344054; font-size: .88rem; font-weight: 700; line-height: 1.35; }
        .staff-hire-form .staff-field-label b { color: #dc2626; font-weight: 800; }
        .staff-hire-form .staff-field-label em { margin-left: 3px; color: #667085; font-weight: 400; font-size: .78rem; font-style: normal; }
        .staff-hire-form select, .staff-hire-form textarea {
          width: 100%; box-sizing: border-box; border: 1px solid #d0d5dd; border-radius: 9px;
          background-color: #fff; color: #101828; font: inherit; transition: border-color .16s, box-shadow .16s;
        }
        .staff-hire-form select { height: 42px; padding: 0 38px 0 12px; text-overflow: ellipsis; }
        .staff-hire-form textarea { resize: vertical; min-height: 82px; padding: 10px 12px; line-height: 1.45; }
        .staff-hire-form select:focus, .staff-hire-form textarea:focus { outline: none; border-color: #7c3aed; box-shadow: 0 0 0 3px rgba(124,58,237,.12); }
        .staff-hire-form textarea::placeholder { color: #98a2b3; }
        .staff-hire-form small { color: var(--muted, #667085); font-size: .76rem; line-height: 1.35; }
        .staff-responsibilities { margin-top: 16px; }
        .staff-form-actions { display: flex; align-items: center; gap: 12px; margin-top: 16px; }
        .staff-form-actions > span { color: var(--muted, #667085); font-size: .82rem; }
        .staff-assignment-section { display: grid; gap: 12px; }
        .staff-list-heading { display: flex; justify-content: space-between; align-items: center; }
        .staff-list-heading h3 { margin: 0; }
        .staff-list-heading span { font-size: .82rem; opacity: .72; }
        .staff-empty-state { text-align: center; border: 1px dashed #cbd5e1; border-radius: 14px; padding: 28px 16px; }
        .staff-empty-state strong, .staff-empty-state p { display: block; }
        .staff-empty-state p { margin: 5px 0 0; opacity: .72; }
        .staff-assignment-cards { align-items: stretch; }
        .staff-assignment-card { min-height: 180px; }
        .staff-assignment-card h3 { margin-bottom: 2px; }
        .staff-role-label { color: #4f46e5; font-weight: 700; font-size: .82rem; margin: 0 0 8px; }
        .staff-email { font-size: .78rem; opacity: .68; word-break: break-word; }
        .staff-responsibility-copy { border-top: 1px solid rgba(148,163,184,.25); padding-top: 10px; }
        .status-pill--active { background: #dcfce7; color: #166534; }
        .status-pill--suspended { background: #fee2e2; color: #991b1b; }
        .staff-remove-action { color: #b91c1c; }
        @media (max-width: 700px) {
          .staff-hire-form { padding: 15px !important; }
          .staff-form-actions { align-items: flex-start; flex-direction: column; }
          .staff-assignment-card { min-height: 0; }
        }
      `}</style>
    </section>
  );
}