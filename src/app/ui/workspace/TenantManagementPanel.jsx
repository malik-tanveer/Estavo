'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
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
import {
  CheckCircle2,
  Edit3,
  Eye,
  LoaderCircle,
  PlusCircle,
  Search,
  Trash2,
  UserRound,
  Users,
} from 'lucide-react';
import { db } from '../../../lib/firebase';
import { uploadFileToStorage } from '../../../lib/storage';
import { logActivity } from '../../../lib/activityLog';
import { useCurrentUser } from '../AuthProvider';

const TENANT_STATUSES = ['Active', 'Notice Given', 'Moved Out', 'Pending'];

const EMPTY_TENANT = {
  fullName: '',
  email: '',
  phone: '',
  cnic: '',
  emergencyContact: '',
  permanentAddress: '',
  propertyId: '',
  unitId: '',
  monthlyRent: '',
  securityDeposit: '',
  moveInDate: '',
  leaseExpiryDate: '',
  status: 'Active',
  userUid: '',
};

export default function TenantManagementPanel() {
  const { user, profile, role } = useCurrentUser();
  const [loading, setLoading] = useState(true);
  const [tenants, setTenants] = useState([]);
  const [properties, setProperties] = useState([]);
  const [units, setUnits] = useState([]);
  const [payments, setPayments] = useState([]);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_TENANT);
  const [photoFile, setPhotoFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const [selectedTenant, setSelectedTenant] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const loadAll = useCallback(async () => {
    if (!db || !user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [tOwn, tMgr, pOwn, pMgr, uOwn, uMgr, payOwn] = await Promise.all([
        getDocs(query(collection(db, 'tenants'), where('ownerUid', '==', user.uid), orderBy('createdAt', 'desc'))).catch(() => null),
        getDocs(query(collection(db, 'tenants'), where('managerUids', 'array-contains', user.uid))).catch(() => null),
        getDocs(query(collection(db, 'properties'), where('ownerUid', '==', user.uid))).catch(() => null),
        getDocs(query(collection(db, 'properties'), where('managerUids', 'array-contains', user.uid))).catch(() => null),
        getDocs(query(collection(db, 'units'), where('ownerUid', '==', user.uid))).catch(() => null),
        getDocs(query(collection(db, 'units'), where('managerUids', 'array-contains', user.uid))).catch(() => null),
        getDocs(query(collection(db, 'payments'), where('ownerUid', '==', user.uid))).catch(() => null),
      ]);

      const mergeSnaps = (a, b) => {
        const m = new Map();
        a?.docs.forEach((d) => m.set(d.id, { id: d.id, ...d.data() }));
        b?.docs.forEach((d) => {
          if (!m.has(d.id)) m.set(d.id, { id: d.id, ...d.data() });
        });
        return Array.from(m.values());
      };

      setTenants(mergeSnaps(tOwn, tMgr));
      setProperties(mergeSnaps(pOwn, pMgr));
      setUnits(mergeSnaps(uOwn, uMgr));
      setPayments(payOwn ? payOwn.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const propertyUnits = useMemo(
    () => units.filter((u) => !form.propertyId || u.propertyId === form.propertyId),
    [units, form.propertyId]
  );

  const filteredTenants = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tenants.filter((t) => {
      const matchQ =
        !q ||
        (t.fullName || '').toLowerCase().includes(q) ||
        (t.email || '').toLowerCase().includes(q) ||
        (t.unitNumber || '').toLowerCase().includes(q) ||
        (t.propertyName || '').toLowerCase().includes(q);
      const matchStatus = statusFilter === 'All' || t.status === statusFilter;
      return matchQ && matchStatus;
    });
  }, [tenants, search, statusFilter]);

  const handleUnitSelect = (unitId) => {
    const unit = units.find((u) => u.id === unitId);
    setForm((prev) => ({
      ...prev,
      unitId,
      monthlyRent: unit?.monthlyRent ?? prev.monthlyRent,
      securityDeposit: unit?.securityDeposit ?? prev.securityDeposit,
    }));
  };

  const startEdit = (t) => {
    setEditingId(t.id);
    setForm({
      fullName: t.fullName || '',
      email: t.email || '',
      phone: t.phone || '',
      cnic: t.cnic || '',
      emergencyContact: t.emergencyContact || '',
      permanentAddress: t.permanentAddress || '',
      propertyId: t.propertyId || '',
      unitId: t.unitId || '',
      monthlyRent: t.monthlyRent || '',
      securityDeposit: t.securityDeposit || '',
      moveInDate: t.moveInDate || '',
      leaseExpiryDate: t.leaseExpiryDate || '',
      status: t.status || 'Active',
      userUid: t.userUid || '',
    });
    setPhotoFile(null);
    setShowForm(true);
  };

  const saveTenant = async (e) => {
    e.preventDefault();
    if (!db || !user) return;
    setBusy(true);
    setErr('');
    setMsg('');
    try {
      const existing = editingId ? tenants.find((t) => t.id === editingId) : null;
      const prop = properties.find((p) => p.id === form.propertyId);
      const unit = units.find((u) => u.id === form.unitId);

      let photoURL = existing?.photoURL || '';
      if (photoFile) {
        photoURL = await uploadFileToStorage(`profile-images/${user.uid}`, photoFile);
      }

      const payload = {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        cnic: form.cnic.trim(),
        emergencyContact: form.emergencyContact.trim(),
        permanentAddress: form.permanentAddress.trim(),
        photoURL,
        propertyId: form.propertyId,
        propertyName: prop?.name || prop?.title || existing?.propertyName || '',
        buildingId: unit?.buildingId || existing?.buildingId || '',
        buildingName: unit?.buildingName || existing?.buildingName || '',
        floor: unit?.floor || existing?.floor || '',
        unitId: form.unitId,
        unitNumber: unit?.unitNumber || existing?.unitNumber || '',
        monthlyRent: Number(form.monthlyRent || 0),
        securityDeposit: Number(form.securityDeposit || 0),
        moveInDate: form.moveInDate,
        leaseExpiryDate: form.leaseExpiryDate,
        status: form.status,
        userUid: form.userUid.trim(),
        ownerUid: prop?.ownerUid || existing?.ownerUid || user.uid,
        managerUids: prop?.managerUids || existing?.managerUids || [],
        updatedAt: serverTimestamp(),
      };

      let tenantId = editingId;
      if (editingId) {
        await updateDoc(doc(db, 'tenants', editingId), payload);
        setMsg(`Updated tenant ${payload.fullName}.`);
      } else {
        const ref = await addDoc(collection(db, 'tenants'), {
          ...payload,
          createdAt: serverTimestamp(),
        });
        tenantId = ref.id;
        await logActivity({
          actorUid: user.uid,
          actorName: profile?.name || user.displayName || '',
          actorEmail: user.email || '',
          actorRole: role,
          action: 'Tenant Added',
          targetType: 'tenants',
          targetId: tenantId,
          description: `Added tenant ${payload.fullName}${payload.unitNumber ? ` to ${payload.unitNumber}` : ''}`,
        });
        setMsg(`Added tenant ${payload.fullName}.`);
      }

      // Sync unit occupancy if a unit is assigned
      if (unit && tenantId) {
        await updateDoc(doc(db, 'units', unit.id), {
          occupancyStatus: payload.status === 'Moved Out' ? 'Available' : 'Occupied',
          tenantId: payload.status === 'Moved Out' ? '' : tenantId,
          tenantUid: payload.status === 'Moved Out' ? '' : payload.userUid,
          tenantName: payload.status === 'Moved Out' ? '' : payload.fullName,
          updatedAt: serverTimestamp(),
        }).catch(() => {});
      }

      setForm(EMPTY_TENANT);
      setEditingId(null);
      setPhotoFile(null);
      setShowForm(false);
      await loadAll();
    } catch (error) {
      setErr(error.message || 'Could not save tenant.');
    } finally {
      setBusy(false);
    }
  };

  const removeTenant = async () => {
    if (!db || !confirmDelete) return;
    const target = confirmDelete;
    setConfirmDelete(null);
    try {
      await deleteDoc(doc(db, 'tenants', target.id));
      if (target.unitId) {
        await updateDoc(doc(db, 'units', target.unitId), {
          occupancyStatus: 'Available',
          tenantId: '',
          tenantUid: '',
          tenantName: '',
          updatedAt: serverTimestamp(),
        }).catch(() => {});
      }
      setMsg(`Removed tenant ${target.fullName}.`);
      await loadAll();
    } catch (error) {
      setErr(error.message || 'Could not remove tenant.');
    }
  };

  if (loading) {
    return (
      <div className="auth-loading">
        <LoaderCircle className="spin-icon" size={26} />
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <section className="registered-list">
        <div className="registered-list__head">
          <div>
            <h2>Tenant Directory ({filteredTenants.length})</h2>
            <p className="muted-note">
              Manage tenant profiles, unit assignments, lease timelines, and payment records.
            </p>
          </div>
          <button
            type="button"
            className="topbar-cta"
            onClick={() => {
              setEditingId(null);
              setForm(EMPTY_TENANT);
              setShowForm((v) => !v);
            }}
          >
            <PlusCircle size={16} />
            {showForm ? 'Close Form' : 'Add Tenant'}
          </button>
        </div>

        <div className="estavo-filter-bar">
          <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
            <Search size={15} style={{ position: 'absolute', left: 12, top: 13, opacity: 0.6 }} />
            <input
              style={{ paddingLeft: 34, width: '100%' }}
              placeholder="Search by tenant name, email, property, or unit..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="All">All Statuses</option>
            {TENANT_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        {err && <p className="auth-error">{err}</p>}
        {msg && (
          <p className="listing-sent">
            <CheckCircle2 size={15} /> {msg}
          </p>
        )}

        {showForm && (
          <form className="listing-form" onSubmit={saveTenant} style={{ marginBottom: 20 }}>
            <h3>{editingId ? 'Edit Tenant Profile' : 'Add & Assign Tenant'}</h3>
            <div className="profile-grid">
              <label>
                Full Name *
                <input
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                />
              </label>
              <label>
                Email *
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </label>
              <label>
                Phone Number *
                <input
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </label>
              <label>
                CNIC / ID Number (Restricted)
                <input
                  value={form.cnic}
                  onChange={(e) => setForm({ ...form, cnic: e.target.value })}
                  placeholder="Optional"
                />
              </label>
              <label>
                Emergency Contact
                <input
                  value={form.emergencyContact}
                  onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })}
                  placeholder="Name & phone"
                />
              </label>
              <label>
                Permanent Address
                <input
                  value={form.permanentAddress}
                  onChange={(e) => setForm({ ...form, permanentAddress: e.target.value })}
                />
              </label>
              <label>
                Assigned Property *
                <select
                  required
                  value={form.propertyId}
                  onChange={(e) => setForm({ ...form, propertyId: e.target.value, unitId: '' })}
                >
                  <option value="">Select Property</option>
                  {properties.map((p) => (
                    <option key={p.id} value={p.id}>{p.name || p.title}</option>
                  ))}
                </select>
              </label>
              <label>
                Assigned Unit
                <select value={form.unitId} onChange={(e) => handleUnitSelect(e.target.value)}>
                  <option value="">Select Unit</option>
                  {propertyUnits.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.unitNumber} ({u.buildingName} · {u.floor}) — {u.occupancyStatus}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Monthly Rent (PKR) *
                <input
                  type="number"
                  required
                  min="0"
                  value={form.monthlyRent}
                  onChange={(e) => setForm({ ...form, monthlyRent: e.target.value })}
                />
              </label>
              <label>
                Security Deposit (PKR)
                <input
                  type="number"
                  min="0"
                  value={form.securityDeposit}
                  onChange={(e) => setForm({ ...form, securityDeposit: e.target.value })}
                />
              </label>
              <label>
                Move-in Date
                <input
                  type="date"
                  value={form.moveInDate}
                  onChange={(e) => setForm({ ...form, moveInDate: e.target.value })}
                />
              </label>
              <label>
                Lease Expiry Date
                <input
                  type="date"
                  value={form.leaseExpiryDate}
                  onChange={(e) => setForm({ ...form, leaseExpiryDate: e.target.value })}
                />
              </label>
              <label>
                Tenant Status
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  {TENANT_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </label>
              <label>
                Linked Tenant User UID (optional)
                <input
                  value={form.userUid}
                  onChange={(e) => setForm({ ...form, userUid: e.target.value })}
                  placeholder="Firebase UID for Tenant portal access"
                />
              </label>
              <label>
                Profile Picture
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>
            <button className="account-submit" disabled={busy}>
              {busy ? <LoaderCircle size={16} className="spin-icon" /> : <Users size={16} />}
              {editingId ? 'Save Tenant Changes' : 'Save & Assign Tenant'}
            </button>
          </form>
        )}

        {filteredTenants.length === 0 ? (
          <div className="empty-state">
            <Users size={28} />
            <h3>No tenants found</h3>
            <p>Add a tenant and assign them to an available unit.</p>
          </div>
        ) : (
          <div className="registered-cards">
            {filteredTenants.map((t) => (
              <article key={t.id} className="registered-item">
                <div className="registered-item__top">
                  <span className="status-pill">{t.status || 'Active'}</span>
                  <div className="row-actions">
                    <button
                      type="button"
                      className="profile-back-link"
                      onClick={() => setSelectedTenant(t)}
                    >
                      <Eye size={12} /> Profile
                    </button>
                    <button
                      type="button"
                      className="profile-back-link"
                      onClick={() => startEdit(t)}
                    >
                      <Edit3 size={12} /> Edit
                    </button>
                    <button
                      type="button"
                      className="profile-back-link"
                      onClick={() => setConfirmDelete(t)}
                    >
                      <Trash2 size={12} /> Remove
                    </button>
                  </div>
                </div>
                <h3>{t.fullName}</h3>
                <p className="registered-item__sub">
                  {t.propertyName || 'Unassigned Property'}
                  {t.unitNumber ? ` · Unit ${t.unitNumber}` : ''}
                  {t.floor ? ` (${t.floor})` : ''}
                </p>
                <p className="registered-item__sub">
                  {t.phone} · {t.email}
                </p>
                <p className="registered-item__sub">
                  Rent: PKR {Number(t.monthlyRent || 0).toLocaleString()} · Expiry:{' '}
                  {t.leaseExpiryDate || '—'}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Tenant Profile Modal */}
      {selectedTenant && (
        <div className="estavo-modal-backdrop" role="dialog" aria-modal="true">
          <div className="estavo-modal">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div className="profile-avatar" style={{ width: 48, height: 48 }}>
                  {selectedTenant.photoURL ? (
                    <img src={selectedTenant.photoURL} alt={selectedTenant.fullName} />
                  ) : (
                    <UserRound size={22} />
                  )}
                </div>
                <div>
                  <h3 style={{ margin: 0 }}>{selectedTenant.fullName}</h3>
                  <small className="muted-note">{selectedTenant.status}</small>
                </div>
              </div>
              <button type="button" className="profile-back-link" onClick={() => setSelectedTenant(null)}>
                Close
              </button>
            </div>
            <p className="registered-item__sub">
              <strong>Property:</strong> {selectedTenant.propertyName || '—'} ·{' '}
              <strong>Building:</strong> {selectedTenant.buildingName || '—'} ·{' '}
              <strong>Floor:</strong> {selectedTenant.floor || '—'} ·{' '}
              <strong>Unit:</strong> {selectedTenant.unitNumber || '—'}
            </p>
            <p className="registered-item__sub">
              <strong>Email:</strong> {selectedTenant.email} · <strong>Phone:</strong> {selectedTenant.phone}
            </p>
            <p className="registered-item__sub">
              <strong>CNIC / ID:</strong> {selectedTenant.cnic || 'Not provided'} ·{' '}
              <strong>Emergency:</strong> {selectedTenant.emergencyContact || '—'}
            </p>
            <p className="registered-item__sub">
              <strong>Permanent Address:</strong> {selectedTenant.permanentAddress || '—'}
            </p>
            <p className="registered-item__sub">
              <strong>Move-in:</strong> {selectedTenant.moveInDate || '—'} ·{' '}
              <strong>Lease Expiry:</strong> {selectedTenant.leaseExpiryDate || '—'}
            </p>
            <div>
              <strong>Payment History ({payments.filter((p) => p.tenantId === selectedTenant.id).length})</strong>
              <div style={{ display: 'grid', gap: 6, marginTop: 8 }}>
                {payments
                  .filter((p) => p.tenantId === selectedTenant.id)
                  .slice(0, 5)
                  .map((p) => (
                    <div key={p.id} className="registered-item" style={{ padding: 10 }}>
                      <div className="registered-item__top">
                        <span>PKR {Number(p.amount || 0).toLocaleString()} ({p.paymentMethod})</span>
                        <span className="status-pill">{p.status}</span>
                      </div>
                      <small>{p.paymentDate}</small>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {confirmDelete && (
        <div className="estavo-modal-backdrop" role="dialog" aria-modal="true">
          <div className="estavo-modal">
            <h3>Remove Tenant</h3>
            <p>
              Remove <strong>{confirmDelete.fullName}</strong>? Their assigned unit will be marked
              Available.
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button type="button" className="profile-back-link" onClick={() => setConfirmDelete(null)}>
                Cancel
              </button>
              <button type="button" className="logout-button" onClick={removeTenant}>
                <Trash2 size={14} /> Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
