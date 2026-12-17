'use client';

import { useEffect, useMemo, useState } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { BarChart3, Download, FileDown, LoaderCircle } from 'lucide-react';
import { db } from '../../../lib/firebase';
import { useCurrentUser } from '../AuthProvider';

function fmtPKR(n) {
  return `PKR ${Number(n || 0).toLocaleString()}`;
}

export default function ReportsAnalyticsPanel() {
  const { user } = useCurrentUser();
  const [loading, setLoading] = useState(true);
  const [propertyFilter, setPropertyFilter] = useState('All');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const [data, setData] = useState({
    properties: [],
    units: [],
    tenants: [],
    agreements: [],
    rentRecords: [],
    payments: [],
    expenses: [],
    maintenance: [],
  });

  useEffect(() => {
    if (!db || !user) {
      setLoading(false);
      return;
    }
    async function load() {
      setLoading(true);
      try {
        const collections = [
          ['properties', 'properties'],
          ['units', 'units'],
          ['tenants', 'tenants'],
          ['agreements', 'rental_agreements'],
          ['rentRecords', 'rent_records'],
          ['payments', 'payments'],
          ['expenses', 'expenses'],
          ['maintenance', 'maintenance_requests'],
        ];

        const results = await Promise.all(
          collections.map(async ([key, col]) => {
            const [own, mgr] = await Promise.all([
              getDocs(query(collection(db, col), where('ownerUid', '==', user.uid))).catch(() => null),
              getDocs(query(collection(db, col), where('managerUids', 'array-contains', user.uid))).catch(() => null),
            ]);
            const map = new Map();
            own?.docs.forEach((d) => map.set(d.id, { id: d.id, ...d.data() }));
            mgr?.docs.forEach((d) => {
              if (!map.has(d.id)) map.set(d.id, { id: d.id, ...d.data() });
            });
            return [key, Array.from(map.values())];
          })
        );

        const next = {};
        results.forEach(([k, v]) => {
          next[k] = v;
        });
        setData(next);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  const inDateRange = (dateStr) => {
    if (!dateStr) return true;
    if (fromDate && dateStr < fromDate) return false;
    if (toDate && dateStr > toDate) return false;
    return true;
  };

  const matchProp = (item) =>
    propertyFilter === 'All' || item.propertyId === propertyFilter || item.id === propertyFilter;

  const metrics = useMemo(() => {
    const props = data.properties.filter(matchProp);
    const units = data.units.filter(matchProp);
    const tenants = data.tenants.filter(matchProp);
    const agreements = data.agreements.filter(matchProp);
    const rentRecords = data.rentRecords.filter(matchProp);
    const payments = data.payments.filter((p) => matchProp(p) && inDateRange(p.paymentDate));
    const expenses = data.expenses.filter((e) => matchProp(e) && inDateRange(e.date));
    const maintenance = data.maintenance.filter(matchProp);

    const occupiedUnits = units.filter((u) => u.occupancyStatus === 'Occupied').length;
    const availableUnits = units.filter((u) => u.occupancyStatus === 'Available').length;
    const occupancyRate = units.length ? Math.round((occupiedUnits / units.length) * 100) : 0;

    const currentMonth = new Date().toISOString().slice(0, 7);
    const currentYear = new Date().toISOString().slice(0, 4);

    const paidPayments = payments.filter((p) => p.status === 'Paid' || p.status === 'Partially Paid');
    const monthlyIncome = paidPayments
      .filter((p) => (p.paymentDate || '').startsWith(currentMonth))
      .reduce((s, p) => s + Number(p.amount || 0), 0);
    const annualIncome = paidPayments
      .filter((p) => (p.paymentDate || '').startsWith(currentYear))
      .reduce((s, p) => s + Number(p.amount || 0), 0);
    const totalIncome = paidPayments.reduce((s, p) => s + Number(p.amount || 0), 0);
    const totalExpenses = expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
    const netOperatingIncome = totalIncome - totalExpenses;

    const pendingRent = rentRecords
      .filter((r) => r.status === 'Pending' || r.status === 'Partially Paid')
      .reduce((s, r) => s + Math.max(0, Number(r.amountDue || 0) - Number(r.amountPaid || 0)), 0);
    const overdueRent = rentRecords
      .filter((r) => r.status === 'Overdue')
      .reduce((s, r) => s + Math.max(0, Number(r.amountDue || 0) - Number(r.amountPaid || 0)), 0);

    const activeTenants = tenants.filter((t) => t.status === 'Active').length;
    const in30Days = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const todayStr = new Date().toISOString().slice(0, 10);
    const expiringAgreements = agreements.filter(
      (a) => a.status === 'Active' && a.endDate && a.endDate >= todayStr && a.endDate <= in30Days
    ).length;

    const completedMaint = maintenance.filter((m) => m.status === 'Completed');
    const pendingMaint = maintenance.filter((m) => m.status !== 'Completed' && m.status !== 'Rejected').length;

    return {
      totalProperties: props.length,
      occupancyRate,
      availableUnits,
      occupiedUnits,
      monthlyIncome,
      annualIncome,
      totalIncome,
      totalExpenses,
      netOperatingIncome,
      pendingRent,
      overdueRent,
      totalTenants: tenants.length,
      activeTenants,
      expiringAgreements,
      totalRequests: maintenance.length,
      pendingMaint,
      completedTasks: completedMaint.length,
    };
  }, [data, propertyFilter, fromDate, toDate]);

  const exportCSV = () => {
    const rows = [
      ['Metric', 'Value'],
      ['Total Properties', metrics.totalProperties],
      ['Occupancy Rate (%)', metrics.occupancyRate],
      ['Occupied Units', metrics.occupiedUnits],
      ['Available Units', metrics.availableUnits],
      ['Monthly Rental Income (PKR)', metrics.monthlyIncome],
      ['Annual Rental Income (PKR)', metrics.annualIncome],
      ['Total Income Filtered (PKR)', metrics.totalIncome],
      ['Total Expenses Filtered (PKR)', metrics.totalExpenses],
      ['Net Operating Income (PKR)', metrics.netOperatingIncome],
      ['Pending Rent (PKR)', metrics.pendingRent],
      ['Overdue Rent (PKR)', metrics.overdueRent],
      ['Total Tenants', metrics.totalTenants],
      ['Active Tenants', metrics.activeTenants],
      ['Expiring Agreements (30d)', metrics.expiringAgreements],
      ['Total Maintenance Requests', metrics.totalRequests],
      ['Pending Maintenance', metrics.pendingMaint],
      ['Completed Maintenance', metrics.completedTasks],
    ];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `estavo-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="auth-loading">
        <LoaderCircle className="spin-icon" size={26} />
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: 22 }}>
      <section className="registered-list">
        <div className="registered-list__head">
          <div>
            <h2><BarChart3 size={18} /> Reports &amp; Analytics</h2>
            <p className="muted-note">
              Real-time property, financial, tenant, and maintenance analytics from Firestore.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="profile-back-link" onClick={exportCSV}>
              <Download size={14} /> Export CSV
            </button>
            <button type="button" className="topbar-cta" onClick={() => window.print()}>
              <FileDown size={14} /> Export PDF
            </button>
          </div>
        </div>

        <div className="estavo-filter-bar">
          <select value={propertyFilter} onChange={(e) => setPropertyFilter(e.target.value)}>
            <option value="All">All Properties</option>
            {data.properties.map((p) => (
              <option key={p.id} value={p.id}>{p.name || p.title}</option>
            ))}
          </select>
          <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} title="From date" />
          <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} title="To date" />
        </div>

        <div className="dashboard-cards">
          <article>
            <small className="dashboard-card__tag">Property Occupancy</small>
            <h2 style={{ fontSize: 28, margin: '8px 0 6px' }}>{metrics.occupancyRate}%</h2>
            <p>{metrics.occupiedUnits} occupied · {metrics.availableUnits} available · {metrics.totalProperties} properties</p>
          </article>
          <article>
            <small className="dashboard-card__tag">Financial Performance</small>
            <h2 style={{ fontSize: 24, margin: '8px 0 6px' }}>{fmtPKR(metrics.netOperatingIncome)}</h2>
            <p>NOI · Income: {fmtPKR(metrics.totalIncome)} · Expenses: {fmtPKR(metrics.totalExpenses)}</p>
          </article>
          <article>
            <small className="dashboard-card__tag">Rent Receivables</small>
            <h2 style={{ fontSize: 24, margin: '8px 0 6px' }}>{fmtPKR(metrics.pendingRent + metrics.overdueRent)}</h2>
            <p>Pending: {fmtPKR(metrics.pendingRent)} · Overdue: {fmtPKR(metrics.overdueRent)}</p>
          </article>
          <article>
            <small className="dashboard-card__tag">Tenants &amp; Leases</small>
            <h2 style={{ fontSize: 28, margin: '8px 0 6px' }}>{metrics.activeTenants}</h2>
            <p>{metrics.totalTenants} total · {metrics.expiringAgreements} expiring in 30d</p>
          </article>
          <article>
            <small className="dashboard-card__tag">Maintenance</small>
            <h2 style={{ fontSize: 28, margin: '8px 0 6px' }}>{metrics.completedTasks} / {metrics.totalRequests}</h2>
            <p>Completed · {metrics.pendingMaint} pending requests</p>
          </article>
          <article>
            <small className="dashboard-card__tag">Annual Rental Income</small>
            <h2 style={{ fontSize: 24, margin: '8px 0 6px' }}>{fmtPKR(metrics.annualIncome)}</h2>
            <p>This month: {fmtPKR(metrics.monthlyIncome)}</p>
          </article>
        </div>
      </section>
    </div>
  );
}
