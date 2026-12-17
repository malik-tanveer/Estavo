'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  collection,
  getDocs,
  limit,
  orderBy,
  query,
  where,
} from 'firebase/firestore';
import {
  Activity,
  Bell,
  Building2,
  CheckCircle2,
  CircleDollarSign,
  DoorOpen,
  FileText,
  Home,
  LoaderCircle,
  TrendingUp,
  Users,
  Wrench,
} from 'lucide-react';
import { db } from '../../../lib/firebase';
import { ROLES } from '../../../lib/rbac';
import { useCurrentUser } from '../AuthProvider';

function fmtCurrency(val) {
  const num = Number(val || 0);
  return `PKR ${num.toLocaleString()}`;
}

export default function RoleDashboardOverview({ onNavigateTab }) {
  const { user, role } = useCurrentUser();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    properties: [],
    buildings: [],
    units: [],
    tenants: [],
    agreements: [],
    rentRecords: [],
    payments: [],
    expenses: [],
    maintenance: [],
    notifications: [],
  });

  useEffect(() => {
    if (!db || !user) {
      setLoading(false);
      return;
    }

    async function load() {
      setLoading(true);
      try {
        if (role === ROLES.MAINTENANCE_STAFF) {
          const [mSnap, nSnap] = await Promise.all([
            getDocs(query(collection(db, 'maintenance_requests'), where('assignedStaffUid', '==', user.uid))).catch(() => null),
            getDocs(query(collection(db, 'notifications'), where('recipientUid', '==', user.uid), orderBy('createdAt', 'desc'), limit(8))).catch(() => null),
          ]);
          setData((prev) => ({
            ...prev,
            maintenance: mSnap ? mSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : [],
            notifications: nSnap ? nSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : [],
          }));
        } else if (role === ROLES.TENANT) {
          const [tSnap, aSnap, rSnap, pSnap, mSnap, nSnap] = await Promise.all([
            getDocs(query(collection(db, 'tenants'), where('userUid', '==', user.uid))).catch(() => null),
            getDocs(query(collection(db, 'rental_agreements'), where('tenantUid', '==', user.uid))).catch(() => null),
            getDocs(query(collection(db, 'rent_records'), where('tenantUid', '==', user.uid))).catch(() => null),
            getDocs(query(collection(db, 'payments'), where('tenantUid', '==', user.uid))).catch(() => null),
            getDocs(query(collection(db, 'maintenance_requests'), where('tenantUid', '==', user.uid))).catch(() => null),
            getDocs(query(collection(db, 'notifications'), where('recipientUid', '==', user.uid), orderBy('createdAt', 'desc'), limit(8))).catch(() => null),
          ]);
          setData((prev) => ({
            ...prev,
            tenants: tSnap ? tSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : [],
            agreements: aSnap ? aSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : [],
            rentRecords: rSnap ? rSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : [],
            payments: pSnap ? pSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : [],
            maintenance: mSnap ? mSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : [],
            notifications: nSnap ? nSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : [],
          }));
        } else if (role === ROLES.PROPERTY_MANAGER) {
          const [pSnap, bSnap, uSnap, tSnap, rSnap, pmtSnap, mSnap, nSnap] = await Promise.all([
            getDocs(query(collection(db, 'properties'), where('managerUids', 'array-contains', user.uid))).catch(() => null),
            getDocs(query(collection(db, 'buildings'), where('managerUids', 'array-contains', user.uid))).catch(() => null),
            getDocs(query(collection(db, 'units'), where('managerUids', 'array-contains', user.uid))).catch(() => null),
            getDocs(query(collection(db, 'tenants'), where('managerUids', 'array-contains', user.uid))).catch(() => null),
            getDocs(query(collection(db, 'rent_records'), where('managerUids', 'array-contains', user.uid))).catch(() => null),
            getDocs(query(collection(db, 'payments'), where('managerUids', 'array-contains', user.uid))).catch(() => null),
            getDocs(query(collection(db, 'maintenance_requests'), where('managerUids', 'array-contains', user.uid))).catch(() => null),
            getDocs(query(collection(db, 'notifications'), where('recipientUid', '==', user.uid), orderBy('createdAt', 'desc'), limit(8))).catch(() => null),
          ]);
          setData((prev) => ({
            ...prev,
            properties: pSnap ? pSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : [],
            buildings: bSnap ? bSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : [],
            units: uSnap ? uSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : [],
            tenants: tSnap ? tSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : [],
            rentRecords: rSnap ? rSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : [],
            payments: pmtSnap ? pmtSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : [],
            maintenance: mSnap ? mSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : [],
            notifications: nSnap ? nSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : [],
          }));
        } else {
          // Owner / Admin
          const [pSnap, bSnap, uSnap, tSnap, rSnap, pmtSnap, eSnap, mSnap, nSnap] = await Promise.all([
            getDocs(query(collection(db, 'properties'), where('ownerUid', '==', user.uid))).catch(() => null),
            getDocs(query(collection(db, 'buildings'), where('ownerUid', '==', user.uid))).catch(() => null),
            getDocs(query(collection(db, 'units'), where('ownerUid', '==', user.uid))).catch(() => null),
            getDocs(query(collection(db, 'tenants'), where('ownerUid', '==', user.uid))).catch(() => null),
            getDocs(query(collection(db, 'rent_records'), where('ownerUid', '==', user.uid))).catch(() => null),
            getDocs(query(collection(db, 'payments'), where('ownerUid', '==', user.uid))).catch(() => null),
            getDocs(query(collection(db, 'expenses'), where('ownerUid', '==', user.uid))).catch(() => null),
            getDocs(query(collection(db, 'maintenance_requests'), where('ownerUid', '==', user.uid))).catch(() => null),
            getDocs(query(collection(db, 'notifications'), where('recipientUid', '==', user.uid), orderBy('createdAt', 'desc'), limit(8))).catch(() => null),
          ]);
          setData((prev) => ({
            ...prev,
            properties: pSnap ? pSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : [],
            buildings: bSnap ? bSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : [],
            units: uSnap ? uSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : [],
            tenants: tSnap ? tSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : [],
            rentRecords: rSnap ? rSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : [],
            payments: pmtSnap ? pmtSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : [],
            expenses: eSnap ? eSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : [],
            maintenance: mSnap ? mSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : [],
            notifications: nSnap ? nSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : [],
          }));
        }
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [user, role]);

  // Financial chart computation from real payments & expenses
  const chartBars = useMemo(() => {
    const months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-US', { month: 'short' });
      months.push({ key, label, income: 0, expense: 0 });
    }

    data.payments.forEach((p) => {
      if (p.status === 'Cancelled') return;
      const dateStr = p.paymentDate || '';
      const bucket = months.find((m) => dateStr.startsWith(m.key));
      if (bucket) bucket.income += Number(p.amount || 0);
    });

    data.expenses.forEach((ex) => {
      const dateStr = ex.date || '';
      const bucket = months.find((m) => dateStr.startsWith(m.key));
      if (bucket) bucket.expense += Number(ex.amount || 0);
    });

    const maxVal = Math.max(1, ...months.flatMap((m) => [m.income, m.expense]));
    return { months, maxVal };
  }, [data.payments, data.expenses]);

  if (loading) {
    return (
      <div className="auth-loading">
        <LoaderCircle className="spin-icon" size={26} />
      </div>
    );
  }

  // Maintenance Staff Dashboard
  if (role === ROLES.MAINTENANCE_STAFF) {
    const assigned = data.maintenance.length;
    const pending = data.maintenance.filter((m) => ['Submitted', 'Approved', 'Assigned'].includes(m.status)).length;
    const inProgress = data.maintenance.filter((m) => m.status === 'In Progress').length;
    const completed = data.maintenance.filter((m) => m.status === 'Completed').length;

    return (
      <section className="admin-overview">
        <div className="dashboard-cards">
          {[
            ['Assigned Tasks', assigned, 'Total tasks assigned to you', Wrench],
            ['Pending Tasks', pending, 'Awaiting start or acceptance', Activity],
            ['In Progress', inProgress, 'Currently being worked on', TrendingUp],
            ['Completed Tasks', completed, 'Finished maintenance jobs', CheckCircle2],
          ].map(([title, val, sub, Icon]) => (
            <article key={title} onClick={() => onNavigateTab?.('maintenance')} style={{ cursor: 'pointer' }}>
              <small className="dashboard-card__tag">
                <Icon size={13} /> {title}
              </small>
              <h2 style={{ fontSize: 30, margin: '8px 0 6px' }}>{val}</h2>
              <p>{sub}</p>
            </article>
          ))}
        </div>

        <div className="registered-list" style={{ marginTop: 22 }}>
          <h2>Recent Task Updates</h2>
          {data.maintenance.length === 0 ? (
            <p className="muted-note">No maintenance tasks assigned to you yet.</p>
          ) : (
            <div className="registered-cards">
              {data.maintenance.slice(0, 6).map((m) => (
                <div key={m.id} className="registered-item">
                  <div className="registered-item__top">
                    <strong>{m.category} — {m.propertyName || 'Property'} ({m.unitNumber || 'Unit'})</strong>
                    <span className="status-pill">{m.status}</span>
                  </div>
                  <p className="registered-item__sub">{m.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }

  // Tenant Dashboard
  if (role === ROLES.TENANT) {
    const activeTenant = data.tenants[0] || null;
    const activeAgreement = data.agreements.find((a) => a.status === 'Active') || data.agreements[0] || null;
    const unpaidRent = data.rentRecords.filter((r) => ['Unpaid', 'Overdue', 'Partially Paid'].includes(r.status));
    const nextDue = unpaidRent[0] || null;
    const activeMaint = data.maintenance.filter((m) => m.status !== 'Completed' && m.status !== 'Rejected').length;

    return (
      <section className="admin-overview">
        <div className="dashboard-cards">
          <article>
            <small className="dashboard-card__tag"><Home size={13} /> My Property</small>
            <h2 style={{ fontSize: 22, margin: '8px 0 6px' }}>
              {activeTenant?.propertyName || activeAgreement?.propertyName || 'Not Assigned'}
            </h2>
            <p>
              {activeTenant?.unitNumber
                ? `Unit ${activeTenant.unitNumber}${activeTenant.buildingName ? ` · ${activeTenant.buildingName}` : ''}`
                : 'No unit assigned yet'}
            </p>
          </article>
          <article>
            <small className="dashboard-card__tag"><CircleDollarSign size={13} /> Monthly Rent</small>
            <h2 style={{ fontSize: 26, margin: '8px 0 6px' }}>
              {fmtCurrency(activeTenant?.monthlyRent || activeAgreement?.monthlyRent || 0)}
            </h2>
            <p>Next due: {nextDue?.dueDate || (activeAgreement?.paymentDueDay ? `Day ${activeAgreement.paymentDueDay} monthly` : '—')}</p>
          </article>
          <article onClick={() => onNavigateTab?.('finance')} style={{ cursor: 'pointer' }}>
            <small className="dashboard-card__tag"><FileText size={13} /> Payment History</small>
            <h2 style={{ fontSize: 26, margin: '8px 0 6px' }}>{data.payments.length}</h2>
            <p>{unpaidRent.length} pending rent record(s)</p>
          </article>
          <article onClick={() => onNavigateTab?.('maintenance')} style={{ cursor: 'pointer' }}>
            <small className="dashboard-card__tag"><Wrench size={13} /> Active Maintenance</small>
            <h2 style={{ fontSize: 26, margin: '8px 0 6px' }}>{activeMaint}</h2>
            <p>{data.maintenance.length} total submitted requests</p>
          </article>
        </div>

        <div className="registered-list" style={{ marginTop: 22 }}>
          <h2>Recent Notifications</h2>
          {data.notifications.length === 0 ? (
            <p className="muted-note">No notifications yet.</p>
          ) : (
            <div className="registered-cards">
              {data.notifications.slice(0, 5).map((n) => (
                <div key={n.id} className="registered-item">
                  <div className="registered-item__top">
                    <strong><Bell size={13} /> {n.title}</strong>
                    <span className="status-pill">{n.read ? 'Read' : 'Unread'}</span>
                  </div>
                  <p className="registered-item__sub">{n.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }

  // Owner & Property Manager Dashboard
  const occupiedUnits = data.units.filter((u) => u.occupancyStatus === 'Occupied').length;
  const vacantUnits = data.units.filter((u) => u.occupancyStatus !== 'Occupied').length;
  const monthlyIncome = data.payments
    .filter((p) => {
      if (p.status !== 'Paid' && p.status !== 'Partially Paid') return false;
      const nowPrefix = new Date().toISOString().slice(0, 7);
      return (p.paymentDate || '').startsWith(nowPrefix);
    })
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  const pendingPayments = data.rentRecords
    .filter((r) => ['Pending', 'Unpaid', 'Overdue', 'Partially Paid'].includes(r.status))
    .reduce((sum, r) => sum + Math.max(0, Number(r.amountDue || 0) - Number(r.amountPaid || 0)), 0);

  const totalExpenses = data.expenses.reduce((sum, ex) => sum + Number(ex.amount || 0), 0);
  const openMaintenance = data.maintenance.filter((m) => m.status !== 'Completed' && m.status !== 'Rejected').length;

  return (
    <section className="admin-overview">
      <div className="dashboard-cards">
        <article onClick={() => onNavigateTab?.('properties')} style={{ cursor: 'pointer' }}>
          <small className="dashboard-card__tag"><Home size={13} /> Total Properties</small>
          <h2 style={{ fontSize: 28, margin: '8px 0 6px' }}>{data.properties.length}</h2>
          <p>{data.buildings.length} buildings</p>
        </article>
        <article onClick={() => onNavigateTab?.('properties')} style={{ cursor: 'pointer' }}>
          <small className="dashboard-card__tag"><DoorOpen size={13} /> Units Occupancy</small>
          <h2 style={{ fontSize: 28, margin: '8px 0 6px' }}>{data.units.length}</h2>
          <p>{occupiedUnits} occupied · {vacantUnits} vacant</p>
        </article>
        <article onClick={() => onNavigateTab?.('tenants')} style={{ cursor: 'pointer' }}>
          <small className="dashboard-card__tag"><Users size={13} /> Total Tenants</small>
          <h2 style={{ fontSize: 28, margin: '8px 0 6px' }}>{data.tenants.length}</h2>
          <p>Active &amp; registered tenants</p>
        </article>
        <article onClick={() => onNavigateTab?.('finance')} style={{ cursor: 'pointer' }}>
          <small className="dashboard-card__tag"><CircleDollarSign size={13} /> Monthly Rental Income</small>
          <h2 style={{ fontSize: 24, margin: '8px 0 6px' }}>{fmtCurrency(monthlyIncome)}</h2>
          <p>Pending rent: {fmtCurrency(pendingPayments)}</p>
        </article>
        {role !== ROLES.PROPERTY_MANAGER && (
          <article onClick={() => onNavigateTab?.('finance')} style={{ cursor: 'pointer' }}>
            <small className="dashboard-card__tag"><TrendingUp size={13} /> Total Expenses</small>
            <h2 style={{ fontSize: 24, margin: '8px 0 6px' }}>{fmtCurrency(totalExpenses)}</h2>
            <p>{data.expenses.length} recorded expense(s)</p>
          </article>
        )}
        <article onClick={() => onNavigateTab?.('maintenance')} style={{ cursor: 'pointer' }}>
          <small className="dashboard-card__tag"><Wrench size={13} /> Maintenance Requests</small>
          <h2 style={{ fontSize: 28, margin: '8px 0 6px' }}>{openMaintenance}</h2>
          <p>{data.maintenance.length} total requests</p>
        </article>
      </div>

      {/* Financial Chart */}
      {role !== ROLES.PROPERTY_MANAGER && (
        <div className="registered-list" style={{ marginTop: 22 }}>
          <div className="registered-list__head">
            <h2>6-Month Financial Overview (Income vs Expenses)</h2>
            <small className="muted-note">Derived from real Firestore payments &amp; expenses</small>
          </div>
          <div className="estavo-chart-grid">
            {chartBars.months.map((m) => (
              <div key={m.key} className="estavo-chart-col">
                <div className="estavo-chart-bars">
                  <div
                    className="estavo-chart-bar estavo-chart-bar--income"
                    style={{ height: `${Math.max(4, Math.round((m.income / chartBars.maxVal) * 120))}px` }}
                    title={`Income: ${fmtCurrency(m.income)}`}
                  />
                  <div
                    className="estavo-chart-bar estavo-chart-bar--expense"
                    style={{ height: `${Math.max(4, Math.round((m.expense / chartBars.maxVal) * 120))}px` }}
                    title={`Expense: ${fmtCurrency(m.expense)}`}
                  />
                </div>
                <small>{m.label}</small>
              </div>
            ))}
          </div>
          <div className="estavo-chart-legend">
            <span><i className="dot-income" /> Rental Income</span>
            <span><i className="dot-expense" /> Expenses</span>
          </div>
        </div>
      )}

      {/* Recent Activities / Notifications */}
      <div className="registered-list" style={{ marginTop: 22 }}>
        <h2>Recent Notifications &amp; Updates</h2>
        {data.notifications.length === 0 ? (
          <p className="muted-note">No recent notifications. Actions across properties, rent, and maintenance will appear here.</p>
        ) : (
          <div className="registered-cards">
            {data.notifications.slice(0, 6).map((n) => (
              <div key={n.id} className="registered-item">
                <div className="registered-item__top">
                  <strong><Building2 size={13} /> {n.title}</strong>
                  <span className="status-pill">{n.read ? 'Read' : 'New'}</span>
                </div>
                <p className="registered-item__sub">{n.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
