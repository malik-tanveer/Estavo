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
  CalendarPlus,
  CheckCircle2,
  CircleDollarSign,
  Edit3,
  ExternalLink,
  LoaderCircle,
  PlusCircle,
  Receipt,
  Trash2,
} from 'lucide-react';
import { db } from '../../../lib/firebase';
import { uploadFileToStorage } from '../../../lib/storage';
import { logActivity } from '../../../lib/activityLog';
import { createNotification } from '../../../lib/notifications';
import { ROLES } from '../../../lib/rbac';
import { useCurrentUser } from '../AuthProvider';

const PAYMENT_METHODS = ['Cash', 'Bank Transfer', 'Online Payment', 'Other'];
const PAYMENT_STATUSES = ['Pending', 'Paid', 'Partially Paid', 'Overdue', 'Cancelled'];
const EXPENSE_CATEGORIES = [
  'Maintenance',
  'Electricity',
  'Water',
  'Gas',
  'Cleaning',
  'Security',
  'Repairs',
  'Taxes',
  'Other',
];

export default function FinancialManagementPanel() {
  const { user, profile, role } = useCurrentUser();
  const isTenant = role === ROLES.TENANT;
  const isOwner = role === ROLES.OWNER || role === ROLES.ADMIN || role === ROLES.SUPER_ADMIN;

  const [subTab, setSubTab] = useState('rent');
  const [loading, setLoading] = useState(true);
  const [rentRecords, setRentRecords] = useState([]);
  const [payments, setPayments] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [properties, setProperties] = useState([]);

  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  // Rent generation
  const [billingMonth, setBillingMonth] = useState(new Date().toISOString().slice(0, 7));

  // Record Payment Form
  const [payForm, setPayForm] = useState({
    rentRecordId: '',
    tenantId: '',
    amount: '',
    paymentDate: new Date().toISOString().slice(0, 10),
    paymentMethod: 'Bank Transfer',
    transactionRef: '',
    status: 'Paid',
    notes: '',
  });
  const [payReceiptFile, setPayReceiptFile] = useState(null);
  const [receiptModal, setReceiptModal] = useState(null);

  // Expense Form
  const [editingExpId, setEditingExpId] = useState(null);
  const [expForm, setExpForm] = useState({
    title: '',
    amount: '',
    category: 'Maintenance',
    propertyId: '',
    date: new Date().toISOString().slice(0, 10),
    description: '',
  });
  const [expReceiptFile, setExpReceiptFile] = useState(null);

  const loadAll = useCallback(async () => {
    if (!db || !user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      if (isTenant) {
        const [rSnap, pSnap] = await Promise.all([
          getDocs(query(collection(db, 'rent_records'), where('tenantUid', '==', user.uid))).catch(() => null),
          getDocs(query(collection(db, 'payments'), where('tenantUid', '==', user.uid))).catch(() => null),
        ]);
        setRentRecords(rSnap ? rSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
        setPayments(pSnap ? pSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
      } else {
        const [rOwn, rMgr, pOwn, pMgr, eOwn, eMgr, tOwn, tMgr, propOwn, propMgr] = await Promise.all([
          getDocs(query(collection(db, 'rent_records'), where('ownerUid', '==', user.uid), orderBy('dueDate', 'desc'))).catch(() => null),
          getDocs(query(collection(db, 'rent_records'), where('managerUids', 'array-contains', user.uid))).catch(() => null),
          getDocs(query(collection(db, 'payments'), where('ownerUid', '==', user.uid), orderBy('paymentDate', 'desc'))).catch(() => null),
          getDocs(query(collection(db, 'payments'), where('managerUids', 'array-contains', user.uid))).catch(() => null),
          getDocs(query(collection(db, 'expenses'), where('ownerUid', '==', user.uid), orderBy('date', 'desc'))).catch(() => null),
          getDocs(query(collection(db, 'expenses'), where('managerUids', 'array-contains', user.uid))).catch(() => null),
          getDocs(query(collection(db, 'tenants'), where('ownerUid', '==', user.uid))).catch(() => null),
          getDocs(query(collection(db, 'tenants'), where('managerUids', 'array-contains', user.uid))).catch(() => null),
          getDocs(query(collection(db, 'properties'), where('ownerUid', '==', user.uid))).catch(() => null),
          getDocs(query(collection(db, 'properties'), where('managerUids', 'array-contains', user.uid))).catch(() => null),
        ]);

        const mergeSnaps = (a, b) => {
          const m = new Map();
          a?.docs.forEach((d) => m.set(d.id, { id: d.id, ...d.data() }));
          b?.docs.forEach((d) => {
            if (!m.has(d.id)) m.set(d.id, { id: d.id, ...d.data() });
          });
          return Array.from(m.values());
        };

        setRentRecords(mergeSnaps(rOwn, rMgr));
        setPayments(mergeSnaps(pOwn, pMgr));
        setExpenses(mergeSnaps(eOwn, eMgr));
        setTenants(mergeSnaps(tOwn, tMgr));
        setProperties(mergeSnaps(propOwn, propMgr));
      }
    } finally {
      setLoading(false);
    }
  }, [user, isTenant]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const generateMonthlyRent = async () => {
    if (!db || !user || !billingMonth) return;
    setBusy(true);
    setErr('');
    setMsg('');
    try {
      const activeTenants = tenants.filter((t) => t.status === 'Active' && Number(t.monthlyRent || 0) > 0);
      let createdCount = 0;
      for (const t of activeTenants) {
        const exists = rentRecords.some(
          (r) => r.tenantId === t.id && r.billingMonth === billingMonth
        );
        if (exists) continue;
        const dueDate = `${billingMonth}-05`;
        await addDoc(collection(db, 'rent_records'), {
          billingMonth,
          dueDate,
          tenantId: t.id,
          tenantUid: t.userUid || '',
          tenantName: t.fullName,
          propertyId: t.propertyId || '',
          propertyName: t.propertyName || '',
          unitId: t.unitId || '',
          unitNumber: t.unitNumber || '',
          amountDue: Number(t.monthlyRent || 0),
          amountPaid: 0,
          status: 'Pending',
          ownerUid: t.ownerUid || user.uid,
          managerUids: t.managerUids || [],
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        if (t.userUid) {
          await createNotification({
            recipientUid: t.userUid,
            title: 'Rent Due Generated',
            message: `Rent for ${billingMonth} (PKR ${Number(t.monthlyRent).toLocaleString()}) is due on ${dueDate}.`,
            type: 'rent',
            linkTab: 'finance',
          });
        }
        createdCount++;
      }
      setMsg(
        createdCount > 0
          ? `Generated ${createdCount} rent due record(s) for ${billingMonth}.`
          : `All active tenants already have rent records for ${billingMonth}.`
      );
      await loadAll();
    } catch (error) {
      setErr(error.message || 'Could not generate rent records.');
    } finally {
      setBusy(false);
    }
  };

  const handleSelectRentRecord = (recordId) => {
    const rec = rentRecords.find((r) => r.id === recordId);
    if (!rec) {
      setPayForm((prev) => ({ ...prev, rentRecordId: '' }));
      return;
    }
    const remaining = Math.max(0, Number(rec.amountDue || 0) - Number(rec.amountPaid || 0));
    setPayForm((prev) => ({
      ...prev,
      rentRecordId: recordId,
      tenantId: rec.tenantId || '',
      amount: remaining || rec.amountDue || '',
    }));
  };

  const recordPayment = async (e) => {
    e.preventDefault();
    if (!db || !user) return;
    setBusy(true);
    setErr('');
    setMsg('');
    try {
      const tenant = tenants.find((t) => t.id === payForm.tenantId);
      const rentRec = rentRecords.find((r) => r.id === payForm.rentRecordId);
      const amt = Number(payForm.amount || 0);
      if (!tenant || amt <= 0) {
        throw new Error('Select a tenant and enter a valid payment amount.');
      }

      let receiptUrl = '';
      if (payReceiptFile) {
        receiptUrl = await uploadFileToStorage(`payment-receipts/${user.uid}`, payReceiptFile);
      }

      const pRef = await addDoc(collection(db, 'payments'), {
        rentRecordId: payForm.rentRecordId || '',
        tenantId: tenant.id,
        tenantUid: tenant.userUid || '',
        tenantName: tenant.fullName,
        propertyId: tenant.propertyId || '',
        propertyName: tenant.propertyName || '',
        unitId: tenant.unitId || '',
        unitNumber: tenant.unitNumber || '',
        amount: amt,
        paymentDate: payForm.paymentDate,
        paymentMethod: payForm.paymentMethod,
        transactionRef: payForm.transactionRef.trim(),
        status: payForm.status,
        notes: payForm.notes.trim(),
        receiptUrl,
        recordedByUid: user.uid,
        ownerUid: tenant.ownerUid || user.uid,
        managerUids: tenant.managerUids || [],
        createdAt: serverTimestamp(),
      });

      if (rentRec && (payForm.status === 'Paid' || payForm.status === 'Partially Paid')) {
        const newPaid = Number(rentRec.amountPaid || 0) + amt;
        const nextStatus = newPaid >= Number(rentRec.amountDue || 0) ? 'Paid' : 'Partially Paid';
        await updateDoc(doc(db, 'rent_records', rentRec.id), {
          amountPaid: newPaid,
          status: nextStatus,
          updatedAt: serverTimestamp(),
        });
      }

      if (tenant.userUid) {
        await createNotification({
          recipientUid: tenant.userUid,
          title: 'Payment Recorded',
          message: `Payment of PKR ${amt.toLocaleString()} (${payForm.paymentMethod}) recorded with status ${payForm.status}.`,
          type: 'payment',
          linkTab: 'finance',
        });
      }

      await logActivity({
        actorUid: user.uid,
        actorName: profile?.name || user.displayName || '',
        actorEmail: user.email || '',
        actorRole: role,
        action: 'Payment Recorded',
        targetType: 'payments',
        targetId: pRef.id,
        description: `Recorded PKR ${amt.toLocaleString()} from ${tenant.fullName} (${payForm.status})`,
      });

      setPayForm({
        rentRecordId: '',
        tenantId: '',
        amount: '',
        paymentDate: new Date().toISOString().slice(0, 10),
        paymentMethod: 'Bank Transfer',
        transactionRef: '',
        status: 'Paid',
        notes: '',
      });
      setPayReceiptFile(null);
      setMsg('Payment recorded successfully.');
      await loadAll();
    } catch (error) {
      setErr(error.message || 'Could not record payment.');
    } finally {
      setBusy(false);
    }
  };

  const saveExpense = async (e) => {
    e.preventDefault();
    if (!db || !user) return;
    setBusy(true);
    setErr('');
    setMsg('');
    try {
      const prop = properties.find((p) => p.id === expForm.propertyId);
      const existing = editingExpId ? expenses.find((x) => x.id === editingExpId) : null;
      let receiptUrl = existing?.receiptUrl || '';
      if (expReceiptFile) {
        receiptUrl = await uploadFileToStorage(`payment-receipts/${user.uid}`, expReceiptFile);
      }

      const payload = {
        title: expForm.title.trim(),
        amount: Number(expForm.amount || 0),
        category: expForm.category,
        propertyId: expForm.propertyId,
        propertyName: prop?.name || prop?.title || existing?.propertyName || 'General',
        date: expForm.date,
        description: expForm.description.trim(),
        receiptUrl,
        createdByUid: existing?.createdByUid || user.uid,
        createdByName: existing?.createdByName || profile?.name || user.displayName || '',
        ownerUid: prop?.ownerUid || existing?.ownerUid || user.uid,
        managerUids: prop?.managerUids || existing?.managerUids || [],
        updatedAt: serverTimestamp(),
      };

      if (editingExpId) {
        await updateDoc(doc(db, 'expenses', editingExpId), payload);
        setMsg('Expense updated.');
      } else {
        await addDoc(collection(db, 'expenses'), {
          ...payload,
          createdAt: serverTimestamp(),
        });
        setMsg('Expense recorded.');
      }

      setEditingExpId(null);
      setExpForm({
        title: '',
        amount: '',
        category: 'Maintenance',
        propertyId: '',
        date: new Date().toISOString().slice(0, 10),
        description: '',
      });
      setExpReceiptFile(null);
      await loadAll();
    } catch (error) {
      setErr(error.message || 'Could not save expense.');
    } finally {
      setBusy(false);
    }
  };

  const deleteExpense = async (id) => {
    if (!db) return;
    if (!window.confirm('Delete this expense record?')) return;
    await deleteDoc(doc(db, 'expenses', id));
    await loadAll();
  };

  const totalCollected = useMemo(
    () =>
      payments
        .filter((p) => p.status === 'Paid' || p.status === 'Partially Paid')
        .reduce((s, p) => s + Number(p.amount || 0), 0),
    [payments]
  );

  const totalExpenses = useMemo(
    () => expenses.reduce((s, x) => s + Number(x.amount || 0), 0),
    [expenses]
  );

  if (loading) {
    return (
      <div className="auth-loading">
        <LoaderCircle className="spin-icon" size={26} />
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <div className="workspace-tabs">
        <button
          type="button"
          className={`workspace-tab ${subTab === 'rent' ? 'is-active' : ''}`}
          onClick={() => setSubTab('rent')}
        >
          <CalendarPlus size={15} /> Rent Records ({rentRecords.length})
        </button>
        <button
          type="button"
          className={`workspace-tab ${subTab === 'payments' ? 'is-active' : ''}`}
          onClick={() => setSubTab('payments')}
        >
          <CircleDollarSign size={15} /> Payments ({payments.length})
        </button>
        {!isTenant && (
          <button
            type="button"
            className={`workspace-tab ${subTab === 'expenses' ? 'is-active' : ''}`}
            onClick={() => setSubTab('expenses')}
          >
            <Receipt size={15} /> Expenses ({expenses.length})
          </button>
        )}
      </div>

      {err && <p className="auth-error">{err}</p>}
      {msg && (
        <p className="listing-sent">
          <CheckCircle2 size={15} /> {msg}
        </p>
      )}

      {/* Rent Records */}
      {subTab === 'rent' && (
        <section className="registered-list">
          <div className="registered-list__head">
            <div>
              <h2>Monthly Rent Records</h2>
              <p className="muted-note">
                Track due dates, paid amounts, partial payments, and overdue rent.
              </p>
            </div>
            {!isTenant && (
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                <input
                  type="month"
                  value={billingMonth}
                  onChange={(e) => setBillingMonth(e.target.value)}
                  style={{ minHeight: 40, padding: '0 10px', borderRadius: 10 }}
                />
                <button
                  type="button"
                  className="topbar-cta"
                  disabled={busy}
                  onClick={generateMonthlyRent}
                >
                  {busy ? <LoaderCircle size={15} className="spin-icon" /> : <CalendarPlus size={15} />}
                  Generate Rent Due
                </button>
              </div>
            )}
          </div>

          {rentRecords.length === 0 ? (
            <div className="empty-state">
              <CircleDollarSign size={28} />
              <h3>No rent records yet</h3>
              <p>{isTenant ? 'Your rent schedule will appear here.' : 'Generate monthly rent records for active tenants above.'}</p>
            </div>
          ) : (
            <div className="registered-cards">
              {rentRecords.map((r) => (
                <article key={r.id} className="registered-item">
                  <div className="registered-item__top">
                    <span className="status-pill">{r.status}</span>
                    <small>Due: {r.dueDate}</small>
                  </div>
                  <h3>{r.tenantName} — {r.propertyName} ({r.unitNumber || 'Unit'})</h3>
                  <p className="registered-item__sub">
                    Month: {r.billingMonth} · Due: PKR {Number(r.amountDue || 0).toLocaleString()} ·
                    Paid: PKR {Number(r.amountPaid || 0).toLocaleString()}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Payments */}
      {subTab === 'payments' && (
        <section className="registered-list">
          <div className="registered-list__head">
            <div>
              <h2>Rent Payments (Total Collected: PKR {totalCollected.toLocaleString()})</h2>
              <p className="muted-note">
                {isTenant
                  ? 'Your verified payment history and receipts.'
                  : 'Manually record verified tenant payments and generate receipts.'}
              </p>
            </div>
          </div>

          {!isTenant && (
            <form className="listing-form" onSubmit={recordPayment} style={{ marginBottom: 20 }}>
              <h3>Record Payment</h3>
              <div className="profile-grid">
                <label>
                  Link Rent Record (optional)
                  <select
                    value={payForm.rentRecordId}
                    onChange={(e) => handleSelectRentRecord(e.target.value)}
                  >
                    <option value="">Standalone Payment</option>
                    {rentRecords
                      .filter((r) => r.status !== 'Paid')
                      .map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.tenantName} — {r.billingMonth} (Due PKR {Number(r.amountDue || 0).toLocaleString()})
                        </option>
                      ))}
                  </select>
                </label>
                <label>
                  Tenant *
                  <select
                    required
                    value={payForm.tenantId}
                    onChange={(e) => setPayForm({ ...payForm, tenantId: e.target.value })}
                  >
                    <option value="">Select Tenant</option>
                    {tenants.map((t) => (
                      <option key={t.id} value={t.id}>{t.fullName} ({t.unitNumber || 'Unit'})</option>
                    ))}
                  </select>
                </label>
                <label>
                  Amount (PKR) *
                  <input
                    type="number"
                    required
                    min="1"
                    value={payForm.amount}
                    onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })}
                  />
                </label>
                <label>
                  Payment Date *
                  <input
                    type="date"
                    required
                    value={payForm.paymentDate}
                    onChange={(e) => setPayForm({ ...payForm, paymentDate: e.target.value })}
                  />
                </label>
                <label>
                  Payment Method
                  <select
                    value={payForm.paymentMethod}
                    onChange={(e) => setPayForm({ ...payForm, paymentMethod: e.target.value })}
                  >
                    {PAYMENT_METHODS.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Payment Status
                  <select
                    value={payForm.status}
                    onChange={(e) => setPayForm({ ...payForm, status: e.target.value })}
                  >
                    {PAYMENT_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Transaction Reference
                  <input
                    value={payForm.transactionRef}
                    onChange={(e) => setPayForm({ ...payForm, transactionRef: e.target.value })}
                    placeholder="Bank ref / Receipt #"
                  />
                </label>
                <label>
                  Upload Receipt (optional)
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    onChange={(e) => setPayReceiptFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>
              <label>
                Notes
                <input
                  value={payForm.notes}
                  onChange={(e) => setPayForm({ ...payForm, notes: e.target.value })}
                />
              </label>
              <button className="account-submit" disabled={busy}>
                {busy ? <LoaderCircle size={16} className="spin-icon" /> : <PlusCircle size={16} />}
                Record Payment
              </button>
            </form>
          )}

          {payments.length === 0 ? (
            <div className="empty-state">
              <Receipt size={28} />
              <h3>No payments recorded</h3>
              <p>Recorded rent payments will appear here with receipts.</p>
            </div>
          ) : (
            <div className="registered-cards">
              {payments.map((p) => (
                <article key={p.id} className="registered-item">
                  <div className="registered-item__top">
                    <span className="status-pill">{p.status}</span>
                    <button
                      type="button"
                      className="profile-back-link"
                      onClick={() => setReceiptModal(p)}
                    >
                      <Receipt size={12} /> Receipt
                    </button>
                  </div>
                  <h3>PKR {Number(p.amount || 0).toLocaleString()} — {p.tenantName}</h3>
                  <p className="registered-item__sub">
                    {p.propertyName} ({p.unitNumber || 'Unit'}) · {p.paymentDate} · {p.paymentMethod}
                  </p>
                  {p.transactionRef && (
                    <p className="registered-item__sub">Ref: {p.transactionRef}</p>
                  )}
                  {p.receiptUrl && (
                    <a href={p.receiptUrl} target="_blank" rel="noreferrer" className="inline-link">
                      Attachment <ExternalLink size={12} />
                    </a>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Expenses */}
      {subTab === 'expenses' && !isTenant && (
        <section className="registered-list">
          <div className="registered-list__head">
            <div>
              <h2>Property Expenses (Total: PKR {totalExpenses.toLocaleString()})</h2>
              <p className="muted-note">Track utilities, maintenance, taxes, and operational costs.</p>
            </div>
          </div>

          <form className="listing-form" onSubmit={saveExpense} style={{ marginBottom: 20 }}>
            <h3>{editingExpId ? 'Edit Expense' : 'Add Expense'}</h3>
            <div className="profile-grid">
              <label>
                Expense Title *
                <input
                  required
                  value={expForm.title}
                  onChange={(e) => setExpForm({ ...expForm, title: e.target.value })}
                  placeholder="e.g. Elevator Servicing"
                />
              </label>
              <label>
                Amount (PKR) *
                <input
                  type="number"
                  required
                  min="1"
                  value={expForm.amount}
                  onChange={(e) => setExpForm({ ...expForm, amount: e.target.value })}
                />
              </label>
              <label>
                Category
                <select
                  value={expForm.category}
                  onChange={(e) => setExpForm({ ...expForm, category: e.target.value })}
                >
                  {EXPENSE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label>
                Property
                <select
                  value={expForm.propertyId}
                  onChange={(e) => setExpForm({ ...expForm, propertyId: e.target.value })}
                >
                  <option value="">General / Portfolio</option>
                  {properties.map((p) => (
                    <option key={p.id} value={p.id}>{p.name || p.title}</option>
                  ))}
                </select>
              </label>
              <label>
                Date *
                <input
                  type="date"
                  required
                  value={expForm.date}
                  onChange={(e) => setExpForm({ ...expForm, date: e.target.value })}
                />
              </label>
              <label>
                Receipt Attachment
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={(e) => setExpReceiptFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>
            <label>
              Description
              <input
                value={expForm.description}
                onChange={(e) => setExpForm({ ...expForm, description: e.target.value })}
              />
            </label>
            <button className="account-submit" disabled={busy}>
              {busy ? <LoaderCircle size={16} className="spin-icon" /> : <PlusCircle size={16} />}
              {editingExpId ? 'Save Expense' : 'Add Expense'}
            </button>
          </form>

          {expenses.length === 0 ? (
            <div className="empty-state">
              <Receipt size={28} />
              <h3>No expenses recorded</h3>
              <p>Add property expenses above to include them in financial reports.</p>
            </div>
          ) : (
            <div className="registered-cards">
              {expenses.map((ex) => (
                <article key={ex.id} className="registered-item">
                  <div className="registered-item__top">
                    <span className="status-pill">{ex.category}</span>
                    {isOwner && (
                      <div className="row-actions">
                        <button
                          type="button"
                          className="profile-back-link"
                          onClick={() => {
                            setEditingExpId(ex.id);
                            setExpForm({
                              title: ex.title || '',
                              amount: ex.amount || '',
                              category: ex.category || 'Maintenance',
                              propertyId: ex.propertyId || '',
                              date: ex.date || '',
                              description: ex.description || '',
                            });
                          }}
                        >
                          <Edit3 size={12} /> Edit
                        </button>
                        <button
                          type="button"
                          className="profile-back-link"
                          onClick={() => deleteExpense(ex.id)}
                        >
                          <Trash2 size={12} /> Delete
                        </button>
                      </div>
                    )}
                  </div>
                  <h3>{ex.title} — PKR {Number(ex.amount || 0).toLocaleString()}</h3>
                  <p className="registered-item__sub">
                    {ex.propertyName || 'General'} · {ex.date}
                  </p>
                  {ex.description && <p className="registered-item__desc">{ex.description}</p>}
                  {ex.receiptUrl && (
                    <a href={ex.receiptUrl} target="_blank" rel="noreferrer" className="inline-link">
                      View Receipt <ExternalLink size={12} />
                    </a>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Payment Receipt Modal */}
      {receiptModal && (
        <div className="estavo-modal-backdrop" role="dialog" aria-modal="true">
          <div className="estavo-modal">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0 }}>ESTAVO Payment Receipt</h3>
              <button type="button" className="profile-back-link" onClick={() => setReceiptModal(null)}>
                Close
              </button>
            </div>
            <p className="registered-item__sub"><strong>Receipt ID:</strong> {receiptModal.id}</p>
            <p className="registered-item__sub"><strong>Tenant:</strong> {receiptModal.tenantName}</p>
            <p className="registered-item__sub">
              <strong>Property / Unit:</strong> {receiptModal.propertyName} ({receiptModal.unitNumber || 'Unit'})
            </p>
            <p className="registered-item__sub">
              <strong>Amount:</strong> PKR {Number(receiptModal.amount || 0).toLocaleString()}
            </p>
            <p className="registered-item__sub">
              <strong>Date:</strong> {receiptModal.paymentDate} · <strong>Method:</strong> {receiptModal.paymentMethod}
            </p>
            <p className="registered-item__sub">
              <strong>Status:</strong> {receiptModal.status}
              {receiptModal.transactionRef ? ` · Ref: ${receiptModal.transactionRef}` : ''}
            </p>
            <button type="button" className="topbar-cta" onClick={() => window.print()}>
              Print Receipt
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
