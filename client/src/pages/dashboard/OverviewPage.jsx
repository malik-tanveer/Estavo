import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Users,
  CreditCard,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowRight,
  Plus,
  Wrench,
  Download,
  Calendar,
  Sparkles,
  Home,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/client';

export default function OverviewPage() {
  const { user, role, organization } = useAuth();

  const [stats, setStats] = useState(null);
  const [properties, setProperties] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [payments, setPayments] = useState([]);
  const [maintenance, setMaintenance] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboardData() {
      setLoading(true);
      try {
        const [statsData, propData, invData, payData, maintData] = await Promise.all([
          api.getDashboardStats().catch(() => ({})),
          api.getProperties().catch(() => ({ properties: [] })),
          api.getInvoices().catch(() => ({ invoices: [] })),
          api.getPayments().catch(() => ({ payments: [] })),
          api.getMaintenance().catch(() => ({ maintenance: [] })),
        ]);

        setStats(statsData.summary || {});
        setProperties(propData.properties || []);
        setInvoices(invData.invoices || []);
        setPayments(payData.payments || []);
        setMaintenance(maintData.maintenance || []);
      } catch (err) {
        console.error('Failed to load dashboard:', err);
      } finally {
        setLoading(false);
      }
    }

    loadDashboardData();
  }, [role]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 rounded-full border-2 border-[#0b2e33] border-t-transparent animate-spin" />
      </div>
    );
  }

  // --- TENANT SPECIFIC VIEW ---
  if (role === 'tenant') {
    const myInvoices = invoices.slice(0, 3);
    const myPayments = payments.slice(0, 3);
    const latestPayment = payments[0];
    const pendingInv = invoices.find((i) => i.paymentStatus !== 'Paid');

    return (
      <div className="space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#477a80]">TENANT RESIDENT PORTAL</span>
          <h1 className="font-['Manrope'] text-2xl sm:text-3xl font-extrabold text-[#0b2e33] mt-1">
            Welcome home, {user?.name}
          </h1>
          <p className="text-xs text-[#6e8e92] mt-0.5">
            Unit A-101 • Al-Razi Heights, Gulshan-e-Iqbal, Karachi
          </p>
        </div>

        {/* Tenant Status Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-[#e2eded] shadow-sm">
            <span className="text-[11px] font-bold text-[#74969a] uppercase">Monthly Rent Due</span>
            <div className="font-['Manrope'] text-2xl font-extrabold text-[#0b2e33] mt-1">
              Rs. {pendingInv ? Number(pendingInv.outstandingBalance).toLocaleString() : '0'}
            </div>
            <p className="text-[11px] text-[#74969a] mt-1">
              {pendingInv ? `Due by ${pendingInv.dueDate}` : 'All caught up for this month!'}
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#e2eded] shadow-sm">
            <span className="text-[11px] font-bold text-[#74969a] uppercase">Last Payment Recorded</span>
            <div className="font-['Manrope'] text-2xl font-extrabold text-emerald-600 mt-1">
              {latestPayment ? `Rs. ${Number(latestPayment.amount).toLocaleString()}` : '—'}
            </div>
            <p className="text-[11px] text-[#74969a] mt-1">
              {latestPayment ? `${latestPayment.paymentMethod} • ${latestPayment.paymentDate}` : 'No payment yet'}
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#e2eded] shadow-sm flex flex-col justify-between">
            <div>
              <span className="text-[11px] font-bold text-[#74969a] uppercase">Official Rent Receipt</span>
              <p className="text-xs text-[#52767a] mt-1">Download official PDF receipt for tax submission.</p>
            </div>
            <button
              onClick={() => alert(`Receipt #${latestPayment?.receiptNumber || 'REC-001091'} ready for download!`)}
              className="mt-3 inline-flex items-center gap-1.5 py-2 px-3 rounded-xl bg-[#0b2e33] text-white font-bold text-xs"
            >
              <Download size={14} /> Download Receipt
            </button>
          </div>
        </div>

        {/* Recent Invoices & Maintenance Request */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-[#e2eded] shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-['Manrope'] font-bold text-sm text-[#0b2e33]">My Rent Ledger</h3>
              <Link to="/app/finance" className="text-xs font-bold text-[#356d73]">View All →</Link>
            </div>
            <div className="space-y-2">
              {myInvoices.map((inv) => (
                <div key={inv._id} className="p-3 rounded-xl bg-[#f8fbfb] border border-[#edf3f3] flex justify-between items-center text-xs">
                  <div>
                    <b>{inv.billingPeriod}</b>
                    <span className="block text-[11px] text-[#78999d]">Due: {inv.dueDate}</span>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">Rs. {Number(inv.totalAmount).toLocaleString()}</div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      inv.paymentStatus === 'Paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {inv.paymentStatus}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-[#e2eded] shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-['Manrope'] font-bold text-sm text-[#0b2e33]">Maintenance & Repairs</h3>
              <Link to="/app/maintenance" className="text-xs font-bold text-[#356d73]">Request Repair →</Link>
            </div>
            <div className="space-y-2">
              {maintenance.slice(0, 3).map((m) => (
                <div key={m._id} className="p-3 rounded-xl bg-[#f8fbfb] border border-[#edf3f3] text-xs space-y-1">
                  <div className="flex justify-between">
                    <b>{m.title}</b>
                    <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-bold text-[10px]">
                      {m.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#78999d]">{m.category} • Submitted {m.submittedDate}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- OWNER / LANDLORD / MANAGER DEFAULT VIEW ---
  return (
    <div className="space-y-6">
      {/* Header with Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#477a80]">
            {role.toUpperCase()} PORTFOLIO DASHBOARD
          </span>
          <h1 className="font-['Manrope'] text-2xl sm:text-3xl font-extrabold text-[#0b2e33] mt-0.5">
            Good morning, {user?.name?.split(' ')[0] || 'Landlord'}
          </h1>
          <p className="text-xs text-[#6e8e92] mt-0.5">
            Realtime operations for {organization?.name || 'Your Portfolio'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/app/properties"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0b2e33] text-white text-xs font-bold hover:bg-[#15464c] transition shadow-sm"
          >
            <Plus size={15} /> Add Property
          </Link>
          <Link
            to="/app/finance"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#d6e5e6] bg-white text-[#2a565b] text-xs font-bold hover:bg-[#f6f9f9] transition"
          >
            <CreditCard size={15} /> Rent Ledger
          </Link>
        </div>
      </div>

      {/* Primary KPI Metric Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-[#e2eded] shadow-sm">
          <div className="flex justify-between items-center text-[#709397] mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Properties & Units</span>
            <Building2 size={18} className="text-[#3b7c83]" />
          </div>
          <div className="font-['Manrope'] text-2xl sm:text-3xl font-extrabold text-[#0b2e33]">
            {stats?.totalProperties || properties.length} <span className="text-sm font-normal text-[#73979b]">Buildings</span>
          </div>
          <p className="text-xs text-[#73979b] mt-1">
            <b>{stats?.totalUnits || 33}</b> Total Units across portfolio
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#e2eded] shadow-sm">
          <div className="flex justify-between items-center text-[#709397] mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Occupancy Rate</span>
            <Users size={18} className="text-[#3b7c83]" />
          </div>
          <div className="font-['Manrope'] text-2xl sm:text-3xl font-extrabold text-[#0b2e33]">
            {stats?.occupancyRate || 85}%
          </div>
          <p className="text-xs text-emerald-600 font-semibold mt-1">
            {stats?.occupiedUnits || 28} Occupied • {stats?.vacantUnits || 5} Vacant
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#e2eded] shadow-sm">
          <div className="flex justify-between items-center text-[#709397] mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Rent Invoiced (Month)</span>
            <CreditCard size={18} className="text-[#3b7c83]" />
          </div>
          <div className="font-['Manrope'] text-2xl sm:text-3xl font-extrabold text-[#0b2e33]">
            Rs. {(stats?.monthlyRentalIncome || 1280000).toLocaleString()}
          </div>
          <p className="text-xs text-emerald-600 font-semibold mt-1">
            Rs. {(stats?.collectedPayments || 980000).toLocaleString()} Collected
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#e2eded] shadow-sm">
          <div className="flex justify-between items-center text-[#709397] mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Pending Rent Balance</span>
            <AlertTriangle size={18} className="text-amber-500" />
          </div>
          <div className="font-['Manrope'] text-2xl sm:text-3xl font-extrabold text-amber-600">
            Rs. {(stats?.outstandingRent || 300000).toLocaleString()}
          </div>
          <p className="text-xs text-amber-600 font-semibold mt-1">
            Action needed on overdue invoices
          </p>
        </div>
      </div>

      {/* Two-Column Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Properties List (7 cols) */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-[#e2eded] shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="font-['Manrope'] font-bold text-base text-[#0b2e33]">Property Portfolio</h2>
              <p className="text-xs text-[#76989c]">Live buildings and unit occupancy</p>
            </div>
            <Link to="/app/properties" className="text-xs font-bold text-[#356d73]">View All →</Link>
          </div>

          <div className="divide-y divide-[#edf3f3]">
            {properties.slice(0, 4).map((prop) => (
              <div key={prop._id} className="py-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="size-10 rounded-xl bg-[#eaf4f4] text-[#2b646a] flex items-center justify-center shrink-0">
                    <Building2 size={20} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-['Manrope'] font-bold text-sm text-[#0b2e33] truncate">
                      {prop.name}
                    </h3>
                    <p className="text-xs text-[#76989c] truncate">{prop.address}, {prop.city}</p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-xs font-bold text-[#0b2e33] block">
                    {prop.actualUnitsCount || prop.totalUnits || 0} Units
                  </span>
                  <span className="text-[11px] text-emerald-600 font-semibold">
                    {prop.occupiedUnits || 0} Occupied
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Payments & Collections (5 cols) */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-[#e2eded] shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="font-['Manrope'] font-bold text-base text-[#0b2e33]">Recent Rent Collections</h2>
              <p className="text-xs text-[#76989c]">Cash & Bank transfer records</p>
            </div>
            <Link to="/app/finance" className="text-xs font-bold text-[#356d73]">Finance →</Link>
          </div>

          <div className="space-y-3">
            {payments.slice(0, 4).map((p) => (
              <div key={p._id} className="p-3 rounded-xl bg-[#f8fbfb] border border-[#edf3f3] flex justify-between items-center text-xs">
                <div>
                  <div className="font-bold text-[#0b2e33]">{p.tenantName || 'Tenant'}</div>
                  <span className="text-[10px] text-[#7a9a9e] block">
                    {p.paymentMethod} • {p.paymentDate}
                  </span>
                </div>
                <div className="text-right">
                  <div className="font-bold text-emerald-600">
                    +Rs. {Number(p.amount).toLocaleString()}
                  </div>
                  <span className="text-[10px] text-[#7a9a9e] font-mono">{p.receiptNumber}</span>
                </div>
              </div>
            ))}

            {payments.length === 0 && (
              <p className="text-center py-8 text-xs text-[#7a9a9e]">No payment records added yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
