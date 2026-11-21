import React, { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from 'recharts';
import { BarChart3, Download, Printer, TrendingUp, Building2 } from 'lucide-react';
import api from '../../api/client';

export default function ReportsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const res = await api.getDashboardStats();
        setData(res);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 rounded-full border-2 border-[#0b2e33] border-t-transparent animate-spin" />
      </div>
    );
  }

  const chartData = data?.monthlyTrends || [
    { month: 'Jun', income: 750000, expenses: 85000 },
    { month: 'Jul', income: 820000, expenses: 95000 },
    { month: 'Aug', income: 890000, expenses: 90000 },
    { month: 'Sep', income: 940000, expenses: 105000 },
    { month: 'Oct', income: 1100000, expenses: 115000 },
    { month: 'Nov', income: 1280000, expenses: 120000 },
  ];

  const breakdown = data?.propertyBreakdown || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#477a80]">PORTFOLIO AUDIT</span>
          <h1 className="font-['Manrope'] text-2xl sm:text-3xl font-extrabold text-[#0b2e33] mt-0.5">
            Reports & Analytics
          </h1>
          <p className="text-xs text-[#6e8e92]">
            Rental income vs expenses, property-wise yield, and occupancy trends
          </p>
        </div>

        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0b2e33] text-white text-xs font-bold hover:bg-[#15464c] transition shadow-sm"
        >
          <Printer size={15} /> Export Report
        </button>
      </div>

      {/* Income vs Expenses Chart Card */}
      <div className="bg-white p-6 rounded-3xl border border-[#e2eded] shadow-sm space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="font-['Manrope'] font-bold text-base text-[#0b2e33]">Rental Income vs Operating Expenses (PKR)</h3>
            <p className="text-xs text-[#719295]">Last 6 months trend</p>
          </div>
        </div>

        <div className="h-72 w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#edf3f3" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#709195' }} />
              <YAxis tick={{ fontSize: 11, fill: '#709195' }} tickFormatter={(val) => `Rs. ${(val / 1000)}k`} />
              <Tooltip formatter={(value) => `Rs. ${Number(value).toLocaleString()}`} />
              <Legend />
              <Bar dataKey="income" name="Rental Collection" fill="#0b2e33" radius={[6, 6, 0, 0]} />
              <Bar dataKey="expenses" name="Building Expenses" fill="#f87171" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Property-wise Yield Table */}
      <div className="bg-white rounded-3xl border border-[#e2eded] overflow-hidden shadow-sm">
        <div className="p-5 border-b border-[#edf3f3]">
          <h3 className="font-['Manrope'] font-bold text-base text-[#0b2e33]">Property Performance & Net Yield</h3>
          <p className="text-xs text-[#719295]">Individual building collection and maintenance expenditure</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#527478]">
            <thead className="bg-[#f8fbfb] text-[10px] font-bold uppercase tracking-wider text-[#7a9b9e] border-b border-[#edf3f3]">
              <tr>
                <th className="py-3 px-5">Building Name</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4">Units</th>
                <th className="py-3 px-4">Occupied</th>
                <th className="py-3 px-4">Collected Rent</th>
                <th className="py-3 px-4">Expenses</th>
                <th className="py-3 px-4 text-right">Net Operating Income</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf3f3]">
              {breakdown.map((row) => (
                <tr key={row.id} className="hover:bg-[#f9fcfe] transition">
                  <td className="py-3.5 px-5 font-bold text-[#0b2e33]">{row.name}</td>
                  <td className="py-3.5 px-4">{row.city}</td>
                  <td className="py-3.5 px-4 font-semibold">{row.unitsCount} Units</td>
                  <td className="py-3.5 px-4 text-emerald-600 font-bold">{row.occupied}</td>
                  <td className="py-3.5 px-4 font-bold text-[#0b2e33]">
                    Rs. {Number(row.collected).toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-red-500">
                    Rs. {Number(row.expenses).toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4 text-right font-['Manrope'] font-extrabold text-sm text-[#0b2e33]">
                    Rs. {Number(row.net).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
