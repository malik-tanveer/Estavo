import React, { useEffect, useState } from 'react';
import { ShieldAlert, Users, Building, Globe, CheckCircle, Ban, X } from 'lucide-react';
import api from '../../api/client';

export default function AdminPage() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [listings, setListings] = useState([]);
  const [activeTab, setActiveTab] = useState('users');
  const [loading, setLoading] = useState(true);

  const loadAdminData = async () => {
    try {
      const [sRes, uRes, lRes] = await Promise.all([
        api.getAdminStats(),
        api.getAdminUsers(),
        api.getAdminListings(),
      ]);
      setStats(sRes);
      setUsers(uRes.users || []);
      setListings(lRes.listings || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleToggleUserStatus = async (userId, currentStatus) => {
    const nextStatus = currentStatus === 'active' ? 'suspended' : 'active';
    try {
      await api.updateAdminUserStatus(userId, nextStatus);
      loadAdminData();
    } catch (e) {
      alert(e.message);
    }
  };

  const handleListingStatus = async (listingId, status) => {
    try {
      await api.updateAdminListingStatus(listingId, status);
      loadAdminData();
    } catch (e) {
      alert(e.message);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 rounded-full border-2 border-[#0b2e33] border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-red-600 flex items-center gap-1.5">
          <ShieldAlert size={15} /> SOFOTONIC SUPER ADMIN
        </span>
        <h1 className="font-['Manrope'] text-2xl sm:text-3xl font-extrabold text-[#0b2e33] mt-0.5">
          Platform Administration
        </h1>
        <p className="text-xs text-[#6e8e92]">
          Manage registered users, moderate marketplace listings, and audit system activity
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-[#e2eded] shadow-sm">
          <span className="text-[10px] uppercase font-bold text-[#719295]">Registered Users</span>
          <div className="font-['Manrope'] text-2xl font-extrabold text-[#0b2e33] mt-1">
            {stats?.totalUsers || users.length}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#e2eded] shadow-sm">
          <span className="text-[10px] uppercase font-bold text-[#719295]">Organizations</span>
          <div className="font-['Manrope'] text-2xl font-extrabold text-[#0b2e33] mt-1">
            {stats?.totalOrganizations || 1}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#e2eded] shadow-sm">
          <span className="text-[10px] uppercase font-bold text-[#719295]">Total Properties</span>
          <div className="font-['Manrope'] text-2xl font-extrabold text-[#0b2e33] mt-1">
            {stats?.totalProperties || 3}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#e2eded] shadow-sm">
          <span className="text-[10px] uppercase font-bold text-[#719295]">Marketplace Listings</span>
          <div className="font-['Manrope'] text-2xl font-extrabold text-[#0b2e33] mt-1">
            {stats?.totalListings || listings.length}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#e2eded] gap-2">
        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2.5 font-bold text-xs border-b-2 transition ${
            activeTab === 'users' ? 'border-[#0b2e33] text-[#0b2e33]' : 'border-transparent text-[#6e8f93]'
          }`}
        >
          All Users ({users.length})
        </button>
        <button
          onClick={() => setActiveTab('listings')}
          className={`px-4 py-2.5 font-bold text-xs border-b-2 transition ${
            activeTab === 'listings' ? 'border-[#0b2e33] text-[#0b2e33]' : 'border-transparent text-[#6e8f93]'
          }`}
        >
          Listings Moderation ({listings.length})
        </button>
      </div>

      {activeTab === 'users' && (
        <div className="bg-white rounded-3xl border border-[#e2eded] overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#527478]">
              <thead className="bg-[#f8fbfb] text-[10px] font-bold uppercase tracking-wider text-[#7a9b9e] border-b border-[#edf3f3]">
                <tr>
                  <th className="py-3 px-5">User</th>
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">Roles</th>
                  <th className="py-3 px-4">Purposes</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf3f3]">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-[#f9fcfe] transition">
                    <td className="py-3.5 px-5">
                      <b className="font-bold text-[#0b2e33] block">{u.name}</b>
                      <span className="text-[10px] text-[#719295]">{u.email}</span>
                    </td>
                    <td className="py-3.5 px-4">{u.phone || '—'}</td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded bg-[#eaf4f4] font-bold text-[10px] text-[#2c656b]">
                        {u.roles?.join(', ')}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-[11px] text-[#719295]">
                      {u.purposes?.join(' • ') || '—'}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        u.status === 'active' ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700'
                      }`}>
                        {u.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleToggleUserStatus(u._id, u.status)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                          u.status === 'active'
                            ? 'text-red-600 hover:bg-red-50'
                            : 'text-emerald-700 hover:bg-emerald-50'
                        }`}
                      >
                        {u.status === 'active' ? 'Suspend' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'listings' && (
        <div className="bg-white rounded-3xl border border-[#e2eded] overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#527478]">
              <thead className="bg-[#f8fbfb] text-[10px] font-bold uppercase tracking-wider text-[#7a9b9e] border-b border-[#edf3f3]">
                <tr>
                  <th className="py-3 px-5">Listing Title</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf3f3]">
                {listings.map((l) => (
                  <tr key={l._id} className="hover:bg-[#f9fcfe] transition">
                    <td className="py-3.5 px-5 font-bold text-[#0b2e33] max-w-xs truncate">{l.title}</td>
                    <td className="py-3.5 px-4">{l.purpose} • {l.propertyType}</td>
                    <td className="py-3.5 px-4">{l.city}</td>
                    <td className="py-3.5 px-4 font-bold text-[#0b2e33]">
                      Rs. {Number(l.price).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-emerald-600">{l.status}</td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={() => handleListingStatus(l._id, 'Published')}
                        className="px-2 py-1 rounded bg-emerald-50 text-emerald-700 font-bold text-[10px]"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleListingStatus(l._id, 'Rejected')}
                        className="px-2 py-1 rounded bg-red-50 text-red-700 font-bold text-[10px]"
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
