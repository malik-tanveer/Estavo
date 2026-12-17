'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  AlertTriangle,
  CheckCircle2,
  Edit3,
  ExternalLink,
  FileText,
  LoaderCircle,
  PlusCircle,
} from 'lucide-react';
import { db } from '../../../lib/firebase';
import { uploadFileToStorage } from '../../../lib/storage';
import { createNotification } from '../../../lib/notifications';
import { ROLES } from '../../../lib/rbac';
import { useCurrentUser } from '../AuthProvider';

const AGREEMENT_STATUSES = ['Draft', 'Active', 'Expired', 'Terminated'];
const RENEWAL_STATUSES = ['Not Due', 'Renewal Requested', 'Renewed', 'Non-Renewal'];

const EMPTY_AGREEMENT = {
  tenantId: '',
  propertyId: '',
  unitId: '',
  startDate: '',
  endDate: '',
  monthlyRent: '',
  securityDeposit: '',
  paymentDueDay: '5',
  status: 'Active',
  renewalStatus: 'Not Due',
  notes: '',
};

function daysUntil(dateStr) {
  if (!dateStr) return null;
  const diff = new Date(dateStr).getTime() - Date.now();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export default function RentalAgreementsPanel() {
  const { user, role } = useCurrentUser();
  const isTenant = role === ROLES.TENANT;

  const [loading, setLoading] = useState(true);
  const [agreements, setAgreements] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [properties, setProperties] = useState([]);
  const [units, setUnits] = useState([]);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_AGREEMENT);
  const [pdfFile, setPdfFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const loadAll = useCallback(async () => {
    if (!db || !user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      if (isTenant) {
        const snap = await getDocs(
          query(collection(db, 'rental_agreements'), where('tenantUid', '==', user.uid))
        ).catch(() => null);
        setAgreements(snap ? snap.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
      } else {
        const [aOwn, aMgr, tOwn, tMgr, pOwn, pMgr, uOwn, uMgr] = await Promise.all([
          getDocs(query(collection(db, 'rental_agreements'), where('ownerUid', '==', user.uid), orderBy('createdAt', 'desc'))).catch(() => null),
          getDocs(query(collection(db, 'rental_agreements'), where('managerUids', 'array-contains', user.uid))).catch(() => null),
          getDocs(query(collection(db, 'tenants'), where('ownerUid', '==', user.uid))).catch(() => null),
          getDocs(query(collection(db, 'tenants'), where('managerUids', 'array-contains', user.uid))).catch(() => null),
          getDocs(query(collection(db, 'properties'), where('ownerUid', '==', user.uid))).catch(() => null),
          getDocs(query(collection(db, 'properties'), where('managerUids', 'array-contains', user.uid))).catch(() => null),
          getDocs(query(collection(db, 'units'), where('ownerUid', '==', user.uid))).catch(() => null),
          getDocs(query(collection(db, 'units'), where('managerUids', 'array-contains', user.uid))).catch(() => null),
        ]);

        const mergeSnaps = (a, b) => {
          const m = new Map();
          a?.docs.forEach((d) => m.set(d.id, { id: d.id, ...d.data() }));
          b?.docs.forEach((d) => {
            if (!m.has(d.id)) m.set(d.id, { id: d.id, ...d.data() });
          });
          return Array.from(m.values());
        };

        setAgreements(mergeSnaps(aOwn, aMgr));
        setTenants(mergeSnaps(tOwn, tMgr));
        setProperties(mergeSnaps(pOwn, pMgr));
        setUnits(mergeSnaps(uOwn, uMgr));
      }
    } finally {
      setLoading(false);
    }
  }, [user, isTenant]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const onSelectTenant = (tenantId) => {
    const t = tenants.find((x) => x.id === tenantId);
    setForm((prev) => ({
      ...prev,
      tenantId,
      propertyId: t?.propertyId || prev.propertyId,
      unitId: t?.unitId || prev.unitId,
      monthlyRent: t?.monthlyRent || prev.monthlyRent,
      securityDeposit: t?.securityDeposit || prev.securityDeposit,
    }));
  };

  const saveAgreement = async (e) => {
    e.preventDefault();
    if (!db || !user) return;
    setBusy(true);
    setErr('');
    setMsg('');
    try {
      const existing = editingId ? agreements.find((a) => a.id === editingId) : null;
      const tenant = tenants.find((t) => t.id === form.tenantId);
      const prop = properties.find((p) => p.id === form.propertyId);
      const unit = units.find((u) => u.id === form.unitId);

      let documentUrl = existing?.documentUrl || '';
      if (pdfFile) {
        documentUrl = await uploadFileToStorage(`rental-agreements/${user.uid}`, pdfFile);
      }

      const payload = {
        tenantId: form.tenantId,
        tenantUid: tenant?.userUid || existing?.tenantUid || '',
        tenantName: tenant?.fullName || existing?.tenantName || '',
        propertyId: form.propertyId,
        propertyName: prop?.name || prop?.title || existing?.propertyName || '',
        unitId: form.unitId,
        unitNumber: unit?.unitNumber || existing?.unitNumber || '',
        startDate: form.startDate,
        endDate: form.endDate,
        monthlyRent: Number(form.monthlyRent || 0),
        securityDeposit: Number(form.securityDeposit || 0),
        paymentDueDay: Number(form.paymentDueDay || 5),
        status: form.status,
        renewalStatus: form.renewalStatus,
        notes: form.notes.trim(),
        documentUrl,
        ownerUid: prop?.ownerUid || existing?.ownerUid || user.uid,
        managerUids: prop?.managerUids || existing?.managerUids || [],
        updatedAt: serverTimestamp(),
      };

      if (editingId) {
        await updateDoc(doc(db, 'rental_agreements', editingId), payload);
        setMsg('Rental agreement updated.');
      } else {
        const ref = await addDoc(collection(db, 'rental_agreements'), {
          ...payload,
          createdAt: serverTimestamp(),
        });
        if (unit) {
          await updateDoc(doc(db, 'units', unit.id), {
            agreementId: ref.id,
            updatedAt: serverTimestamp(),
          }).catch(() => {});
        }
        if (payload.tenantUid) {
          await createNotification({
            recipientUid: payload.tenantUid,
            title: 'New Rental Agreement',
            message: `Your rental agreement for ${payload.propertyName} (${payload.unitNumber}) is now ${payload.status}.`,
            type: 'agreement',
            linkTab: 'agreements',
          });
        }
        setMsg('Rental agreement created.');
      }

      setForm(EMPTY_AGREEMENT);
      setEditingId(null);
      setPdfFile(null);
      setShowForm(false);
      await loadAll();
    } catch (error) {
      setErr(error.message || 'Could not save rental agreement.');
    } finally {
      setBusy(false);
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
    <section className="registered-list">
      <div className="registered-list__head">
        <div>
          <h2>Rental Agreements ({agreements.length})</h2>
          <p className="muted-note">
            {isTenant
              ? 'View your active lease terms, payment due date, and uploaded agreement PDF.'
              : 'Create, manage, and upload PDF rental agreements linked to tenants and units.'}
          </p>
        </div>
        {!isTenant && (
          <button
            type="button"
            className="topbar-cta"
            onClick={() => {
              setEditingId(null);
              setForm(EMPTY_AGREEMENT);
              setShowForm((v) => !v);
            }}
          >
            <PlusCircle size={16} />
            {showForm ? 'Close Form' : 'Create Agreement'}
          </button>
        )}
      </div>

      {err && <p className="auth-error">{err}</p>}
      {msg && (
        <p className="listing-sent">
          <CheckCircle2 size={15} /> {msg}
        </p>
      )}

      {!isTenant && showForm && (
        <form className="listing-form" onSubmit={saveAgreement} style={{ marginBottom: 20 }}>
          <h3>{editingId ? 'Edit Rental Agreement' : 'New Rental Agreement'}</h3>
          <div className="profile-grid">
            <label>
              Tenant *
              <select
                required
                value={form.tenantId}
                onChange={(e) => onSelectTenant(e.target.value)}
              >
                <option value="">Select Tenant</option>
                {tenants.map((t) => (
                  <option key={t.id} value={t.id}>{t.fullName} ({t.unitNumber || 'No unit'})</option>
                ))}
              </select>
            </label>
            <label>
              Property *
              <select
                required
                value={form.propertyId}
                onChange={(e) => setForm({ ...form, propertyId: e.target.value })}
              >
                <option value="">Select Property</option>
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>{p.name || p.title}</option>
                ))}
              </select>
            </label>
            <label>
              Unit
              <select
                value={form.unitId}
                onChange={(e) => setForm({ ...form, unitId: e.target.value })}
              >
                <option value="">Select Unit</option>
                {units
                  .filter((u) => !form.propertyId || u.propertyId === form.propertyId)
                  .map((u) => (
                    <option key={u.id} value={u.id}>{u.unitNumber} ({u.floor})</option>
                  ))}
              </select>
            </label>
            <label>
              Start Date *
              <input
                type="date"
                required
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              />
            </label>
            <label>
              End Date *
              <input
                type="date"
                required
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              />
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
              Payment Due Day (1–28)
              <input
                type="number"
                min="1"
                max="28"
                value={form.paymentDueDay}
                onChange={(e) => setForm({ ...form, paymentDueDay: e.target.value })}
              />
            </label>
            <label>
              Agreement Status
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                {AGREEMENT_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>
            <label>
              Renewal Status
              <select
                value={form.renewalStatus}
                onChange={(e) => setForm({ ...form, renewalStatus: e.target.value })}
              >
                {RENEWAL_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>
            <label>
              Agreement PDF
              <input
                type="file"
                accept="application/pdf,image/*"
                onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>
          <label>
            Terms / Notes
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </label>
          <button className="account-submit" disabled={busy}>
            {busy ? <LoaderCircle size={16} className="spin-icon" /> : <FileText size={16} />}
            {editingId ? 'Save Agreement' : 'Create Agreement'}
          </button>
        </form>
      )}

      {agreements.length === 0 ? (
        <div className="empty-state">
          <FileText size={28} />
          <h3>No rental agreements yet</h3>
          <p>{isTenant ? 'Your landlord has not linked an agreement yet.' : 'Create your first rental agreement above.'}</p>
        </div>
      ) : (
        <div className="registered-cards">
          {agreements.map((a) => {
            const left = daysUntil(a.endDate);
            const expiringSoon = left !== null && left >= 0 && left <= 30 && a.status === 'Active';
            return (
              <article key={a.id} className="registered-item">
                <div className="registered-item__top">
                  <span className="status-pill">{a.status}</span>
                  {!isTenant && (
                    <button
                      type="button"
                      className="profile-back-link"
                      onClick={() => {
                        setEditingId(a.id);
                        setForm({
                          tenantId: a.tenantId || '',
                          propertyId: a.propertyId || '',
                          unitId: a.unitId || '',
                          startDate: a.startDate || '',
                          endDate: a.endDate || '',
                          monthlyRent: a.monthlyRent || '',
                          securityDeposit: a.securityDeposit || '',
                          paymentDueDay: a.paymentDueDay || '5',
                          status: a.status || 'Active',
                          renewalStatus: a.renewalStatus || 'Not Due',
                          notes: a.notes || '',
                        });
                        setShowForm(true);
                      }}
                    >
                      <Edit3 size={12} /> Edit
                    </button>
                  )}
                </div>
                <h3>{a.tenantName} — {a.propertyName} ({a.unitNumber || 'Unit'})</h3>
                <p className="registered-item__sub">
                  Term: {a.startDate} → {a.endDate} · Renewal: {a.renewalStatus || 'Not Due'}
                </p>
                <p className="registered-item__sub">
                  Rent: PKR {Number(a.monthlyRent || 0).toLocaleString()} · Deposit: PKR{' '}
                  {Number(a.securityDeposit || 0).toLocaleString()} · Due Day: {a.paymentDueDay || 5}
                </p>
                {expiringSoon && (
                  <p className="auth-error" style={{ marginTop: 8 }}>
                    <AlertTriangle size={14} /> Expiring in {left} day(s)
                  </p>
                )}
                {a.documentUrl && (
                  <a href={a.documentUrl} target="_blank" rel="noreferrer" className="inline-link" style={{ marginTop: 8 }}>
                    <FileText size={13} /> View Agreement PDF <ExternalLink size={12} />
                  </a>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
