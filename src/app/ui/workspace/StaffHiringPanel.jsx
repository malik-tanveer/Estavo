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
import { useCurrentUser } from '../AuthProvider';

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

  if (loading) {
    return (
      <div className="auth-loading">
        <LoaderCircle className="spin-icon" size={24} />
      </div>
    );
  }

  return (
    <section className="registered-list">
      <h2><UserCheck size={18} /> Staff Hiring &amp; Team Assignments ({assignments.length})</h2>
      <p className="muted-note" style={{ marginBottom: 14 }}>
        Hire Property Managers, Property Agents, and Maintenance Staff, assign properties/buildings,
        and define responsibilities.
      </p>

      {err && <p className="auth-error">{err}</p>}
      {msg && (
        <p className="listing-sent" style={{ marginBottom: 14 }}>
          <CheckCircle2 size={15} /> {msg}
        </p>
      )}

      <form className="listing-form" onSubmit={handleHireAndAssign} style={{ marginBottom: 20 }}>
        <h3>Hire / Assign Team Member</h3>
        <div className="profile-grid">
          <label>
            Select User *
            <select
              required
              value={form.staffUid}
              onChange={(e) => setForm({ ...form, staffUid: e.target.value })}
            >
              <option value="">Choose registered user...</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name || 'Unnamed'} ({m.email}) — {m.role || 'owner'}
                </option>
              ))}
            </select>
          </label>
          <label>
            Staff Role *
            <select
              value={form.staffRole}
              onChange={(e) => setForm({ ...form, staffRole: e.target.value })}
            >
              {STAFF_ROLES.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </label>
          <label>
            Assign Property (optional)
            <select
              value={form.propertyId}
              onChange={(e) => setForm({ ...form, propertyId: e.target.value, buildingId: '' })}
            >
              <option value="">All Society Properties</option>
              {properties.map((p) => (
                <option key={p.id} value={p.id}>{p.name || p.title}</option>
              ))}
            </select>
          </label>
          <label>
            Assign Building (optional)
            <select
              value={form.buildingId}
              onChange={(e) => setForm({ ...form, buildingId: e.target.value })}
            >
              <option value="">All Buildings</option>
              {buildings
                .filter((b) => !form.propertyId || b.propertyId === form.propertyId)
                .map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
            </select>
          </label>
        </div>
        <label>
          Responsibilities &amp; Permissions Scope
          <input
            value={form.responsibilities}
            onChange={(e) => setForm({ ...form, responsibilities: e.target.value })}
            placeholder="e.g. Manage Block A rent collection and maintenance tickets"
          />
        </label>
        <button className="account-submit" disabled={busy}>
          {busy ? <LoaderCircle size={16} className="spin-icon" /> : <PlusCircle size={16} />}
          Hire &amp; Assign Staff
        </button>
      </form>

      {assignments.length === 0 ? (
        <p className="muted-note">No staff assignments created yet.</p>
      ) : (
        <div className="registered-cards">
          {assignments.map((a) => (
            <article key={a.id} className="registered-item">
              <div className="registered-item__top">
                <span className="status-pill">{a.status || 'active'}</span>
                <div className="row-actions">
                  <button
                    type="button"
                    className="profile-back-link"
                    onClick={() => toggleAssignmentStatus(a)}
                  >
                    {a.status === 'active' ? 'Suspend' : 'Activate'}
                  </button>
                  <button
                    type="button"
                    className="profile-back-link"
                    onClick={() => removeAssignment(a.id)}
                  >
                    <Trash2 size={12} /> Remove
                  </button>
                </div>
              </div>
              <h3>{a.staffName} — {a.staffRole}</h3>
              <p className="registered-item__sub">
                {a.propertyName}{a.buildingName ? ` · ${a.buildingName}` : ''} · {a.staffEmail}
              </p>
              {a.responsibilities && <p className="registered-item__desc">{a.responsibilities}</p>}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
