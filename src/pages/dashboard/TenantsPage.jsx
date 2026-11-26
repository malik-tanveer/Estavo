import React, { useEffect, useState } from 'react';
import { Users, Plus, Search, Phone, Mail, FileText, CheckCircle2, UserX, X } from 'lucide-react';
import api from '../../api/client';

export default function TenantsPage() {
  const [tenants, setTenants] = useState([]);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [search, setSearch] = useState('');

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    cnic: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    assignedPropertyId: '',
    assignedUnitId: '',
    moveInDate: new Date().toISOString().split('T')[0],
    securityDeposit: '70000',
    monthlyRent: '35000',
    leaseStartDate: new Date().toISOString().split('T')[0],
    leaseEndDate: '2027-11-30',
  });
  const [propertyUnits, setPropertyUnits] = useState([]);
  const [busy, setBusy] = useState(false);

  const fetchTenants = async () => {
    try {
      const [tRes, pRes] = await Promise.all([api.getTenants(), api.getProperties()]);
      setTenants(tRes.tenants || []);
      setProperties(pRes.properties || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTenants();
  }, []);

  const handlePropertyChange = async (propId) => {
    setForm((prev) => ({ ...prev, assignedPropertyId: propId, assignedUnitId: '' }));
    if (!propId) {
      setPropertyUnits([]);
      return;
    }
    try {
      const res = await api.getProperty(propId);
      const vacant = (res.units || []).filter((u) => u.status === 'Vacant');
      setPropertyUnits(vacant);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.createTenant(form);
      setModalOpen(false);
      setForm({
        name: '',
        email: '',
        phone: '',
        cnic: '',
        emergencyContactName: '',
        emergencyContactPhone: '',
        assignedPropertyId: '',
        assignedUnitId: '',
        moveInDate: new Date().toISOString().split('T')[0],
        securityDeposit: '70000',
        monthlyRent: '35000',
        leaseStartDate: new Date().toISOString().split('T')[0],
        leaseEndDate: '2027-11-30',
      });
      fetchTenants();
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleVacate = async (id) => {
    if (!window.confirm('Mark this tenant as moved out and vacate their unit?')) return;
    try {
      await api.vacateTenant(id);
      fetchTenants();
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const filtered = tenants.filter((t) =>
    `${t.name} ${t.phone} ${t.cnic} ${t.propertyName} ${t.unitNumber}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#477a80]">TENANCY DIRECTORY</span>
          <h1 className="font-['Manrope'] text-2xl sm:text-3xl font-extrabold text-[#0b2e33] mt-0.5">
            Tenants & Leases
          </h1>
          <p className="text-xs text-[#6e8e92]">
            Active residents, CNIC verification records, and move-in leases
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0b2e33] text-white text-xs font-bold hover:bg-[#15464c] transition shadow-sm"
        >
          <Plus size={16} /> Register New Tenant
        </button>
      </div>

      {/* Search */}
      <div className="bg-white p-3 rounded-2xl border border-[#e2eded] shadow-sm flex items-center gap-3">
        <Search size={16} className="text-[#62878b]" />
        <input
          type="text"
          placeholder="Search by tenant name, phone, CNIC, or unit number..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full text-xs text-[#0b2e33] outline-none"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl border border-[#e2eded] overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-12 text-center text-xs text-[#73979b]">Loading tenants...</div>
        ) : filtered.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#527478]">
              <thead className="bg-[#f8fbfb] text-[10px] font-bold uppercase tracking-wider text-[#7a9b9e] border-b border-[#edf3f3]">
                <tr>
                  <th className="py-3 px-5">Tenant Name</th>
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">CNIC</th>
                  <th className="py-3 px-4">Building & Unit</th>
                  <th className="py-3 px-4">Security Deposit</th>
                  <th className="py-3 px-4">Move-in Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf3f3]">
                {filtered.map((t) => (
                  <tr key={t._id} className="hover:bg-[#f9fcfe] transition">
                    <td className="py-3.5 px-5">
                      <b className="font-bold text-[#0b2e33] block">{t.name}</b>
                      {t.emergencyContactName && (
                        <span className="text-[10px] text-[#799a9d]">
                          Emerg: {t.emergencyContactName} ({t.emergencyContactPhone})
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <div>{t.phone}</div>
                      <span className="text-[10px] text-[#799a9d] block">{t.email}</span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[11px]">{t.cnic || '—'}</td>
                    <td className="py-3.5 px-4">
                      <b className="text-[#0b2e33]">{t.unitNumber}</b>
                      <span className="block text-[10px] text-[#799a9d]">{t.propertyName}</span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#0b2e33]">
                      Rs. {Number(t.securityDeposit).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4">{t.moveInDate || t.leaseStartDate}</td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        t.status === 'Active' ? 'bg-emerald-50 text-emerald-800' : 'bg-gray-100 text-gray-700'
                      }`}>
                        {t.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {t.status === 'Active' && (
                        <button
                          onClick={() => handleVacate(t._id)}
                          className="px-2.5 py-1 rounded-lg text-amber-700 hover:bg-amber-50 font-semibold text-[11px] transition"
                          title="Vacate tenant"
                        >
                          Move Out
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-16 p-6">
            <Users size={36} className="mx-auto text-[#799ea1] mb-2" />
            <h4 className="font-bold text-sm text-[#0b2e33]">No tenants registered</h4>
            <p className="text-xs text-[#6e8e92] mt-1">Register tenants to assign units and generate rent invoices.</p>
            <button
              onClick={() => setModalOpen(true)}
              className="mt-3 px-4 py-2 rounded-xl bg-[#0b2e33] text-white text-xs font-bold"
            >
              Register Tenant
            </button>
          </div>
        )}
      </div>

      {/* Register Tenant Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-[#e2eded] space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center border-b border-[#edf3f3] pb-3">
              <h3 className="font-['Manrope'] font-bold text-lg text-[#0b2e33]">Register New Tenant</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="text-[#6e8e92]">
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Bilal Hussain"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">CNIC / ID Number</label>
                <input
                  type="text"
                  placeholder="42101-1234567-1"
                  value={form.cnic}
                  onChange={(e) => setForm({ ...form, cnic: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">Phone / WhatsApp</label>
                <input
                  type="tel"
                  required
                  placeholder="+92 312 3456789"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">Email</label>
                <input
                  type="email"
                  placeholder="tenant@gmail.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none"
                />
              </div>
            </div>

            {/* Property and Unit Assignment */}
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#edf3f3]">
              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">Assign Property</label>
                <select
                  required
                  value={form.assignedPropertyId}
                  onChange={(e) => handlePropertyChange(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none bg-white"
                >
                  <option value="">Select Building</option>
                  {properties.map((p) => (
                    <option key={p._id} value={p._id}>{p.name} ({p.city})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">Assign Unit</label>
                <select
                  required
                  value={form.assignedUnitId}
                  onChange={(e) => {
                    const uId = e.target.value;
                    const u = propertyUnits.find((item) => String(item._id) === String(uId));
                    setForm({
                      ...form,
                      assignedUnitId: uId,
                      monthlyRent: u ? String(u.monthlyRent) : form.monthlyRent,
                      securityDeposit: u ? String(u.securityDeposit) : form.securityDeposit,
                    });
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none bg-white"
                >
                  <option value="">Select Vacant Unit</option>
                  {propertyUnits.map((u) => (
                    <option key={u._id} value={u._id}>
                      Unit {u.unitNumber} ({u.type} - Rs. {Number(u.monthlyRent).toLocaleString()})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">Monthly Rent (PKR)</label>
                <input
                  type="number"
                  required
                  value={form.monthlyRent}
                  onChange={(e) => setForm({ ...form, monthlyRent: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">Security Deposit</label>
                <input
                  type="number"
                  value={form.securityDeposit}
                  onChange={(e) => setForm({ ...form, securityDeposit: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">Move-In / Lease Start</label>
                <input
                  type="date"
                  value={form.moveInDate}
                  onChange={(e) => setForm({ ...form, moveInDate: e.target.value, leaseStartDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">Lease End Date</label>
                <input
                  type="date"
                  value={form.leaseEndDate}
                  onChange={(e) => setForm({ ...form, leaseEndDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none bg-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-[#edf3f3]">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#dce6e7] text-xs font-bold text-[#567579]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="px-5 py-2 rounded-xl bg-[#0b2e33] text-white text-xs font-bold hover:bg-[#15464c] transition"
              >
                {busy ? 'Registering...' : 'Register Tenant'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
