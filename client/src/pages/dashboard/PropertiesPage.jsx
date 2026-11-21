import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Plus, Search, MapPin, Trash2, ArrowRight, X } from 'lucide-react';
import api from '../../api/client';

export default function PropertiesPage() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [search, setSearch] = useState('');

  const [form, setForm] = useState({
    name: '',
    category: 'Apartment Building',
    address: '',
    city: 'Karachi',
    area: 'Gulshan-e-Iqbal',
    floors: '4',
    totalUnits: '8',
    description: '',
  });
  const [busy, setBusy] = useState(false);

  const fetchProperties = async () => {
    try {
      const res = await api.getProperties();
      setProperties(res.properties || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.createProperty(form);
      setModalOpen(false);
      setForm({
        name: '',
        category: 'Apartment Building',
        address: '',
        city: 'Karachi',
        area: 'Gulshan-e-Iqbal',
        floors: '4',
        totalUnits: '8',
        description: '',
      });
      fetchProperties();
    } catch (err) {
      alert('Error creating property: ' + err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this property and its units?')) return;
    try {
      await api.deleteProperty(id);
      fetchProperties();
    } catch (e) {
      alert('Error: ' + e.message);
    }
  };

  const filtered = properties.filter((p) =>
    `${p.name} ${p.address} ${p.city} ${p.category}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#477a80]">PORTFOLIO MANAGEMENT</span>
          <h1 className="font-['Manrope'] text-2xl sm:text-3xl font-extrabold text-[#0b2e33] mt-0.5">
            Properties & Buildings
          </h1>
          <p className="text-xs text-[#6e8e92]">
            Organize apartment towers, residential flats, and commercial plazas
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0b2e33] text-white text-xs font-bold hover:bg-[#15464c] transition shadow-sm"
        >
          <Plus size={16} /> Add Property
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-3 rounded-2xl border border-[#e2eded] shadow-sm flex items-center gap-3">
        <Search size={16} className="text-[#62878b]" />
        <input
          type="text"
          placeholder="Filter properties by name, location, or type..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full text-xs text-[#0b2e33] outline-none"
        />
      </div>

      {/* Property Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-64 bg-white rounded-2xl animate-pulse border border-[#e2eded]" />
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((prop) => (
            <div
              key={prop._id}
              className="bg-white rounded-2xl border border-[#e2eded] overflow-hidden shadow-sm hover:shadow-md hover:border-[#b4d6d8] transition flex flex-col justify-between"
            >
              <div className="p-5 space-y-3">
                <div className="flex justify-between items-start">
                  <span className="px-2.5 py-0.5 rounded-md bg-[#eaf4f4] text-[#2b646a] text-[11px] font-bold">
                    {prop.category}
                  </span>
                  <span className="text-[11px] text-[#78999d] font-mono">{prop.referenceId}</span>
                </div>

                <h3 className="font-['Manrope'] font-bold text-lg text-[#0b2e33]">
                  {prop.name}
                </h3>

                <p className="flex items-center gap-1.5 text-xs text-[#6e8e92]">
                  <MapPin size={13} className="shrink-0 text-[#3b7c83]" />
                  {prop.address}, {prop.city}
                </p>

                <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#edf3f3] text-center text-xs">
                  <div className="p-2 rounded-xl bg-[#f8fbfb]">
                    <span className="text-[10px] text-[#78999d] block">Floors</span>
                    <b>{prop.floors || 1}</b>
                  </div>
                  <div className="p-2 rounded-xl bg-[#f8fbfb]">
                    <span className="text-[10px] text-[#78999d] block">Units</span>
                    <b>{prop.actualUnitsCount || prop.totalUnits || 0}</b>
                  </div>
                  <div className="p-2 rounded-xl bg-[#f8fbfb]">
                    <span className="text-[10px] text-emerald-600 block">Occupied</span>
                    <b className="text-emerald-700">{prop.occupiedUnits || 0}</b>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-[#f8fbfb] border-t border-[#edf3f3] flex justify-between items-center text-xs">
                <button
                  onClick={() => handleDelete(prop._id)}
                  className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition"
                  title="Delete Property"
                >
                  <Trash2 size={15} />
                </button>

                <Link
                  to={`/app/properties/${prop._id}`}
                  className="font-bold text-[#0b2e33] hover:text-[#18535a] transition inline-flex items-center gap-1"
                >
                  Manage Units <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-2xl border border-[#e2eded] p-6">
          <Building2 size={36} className="mx-auto text-[#62878b] mb-2" />
          <h3 className="font-bold text-base text-[#0b2e33]">No properties registered</h3>
          <p className="text-xs text-[#6e8e92] mt-1">Start by adding your first building or rental property.</p>
          <button
            onClick={() => setModalOpen(true)}
            className="mt-4 px-4 py-2 rounded-xl bg-[#0b2e33] text-white font-bold text-xs"
          >
            Add Property
          </button>
        </div>
      )}

      {/* Add Property Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-[#e2eded] space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center border-b border-[#edf3f3] pb-3">
              <h3 className="font-['Manrope'] font-bold text-lg text-[#0b2e33]">Add New Property</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="text-[#6e8e92]">
                <X size={18} />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#355b60] mb-1">Property Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Al-Razi Heights, Clifton Residency"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none bg-white"
                >
                  <option value="Apartment Building">Apartment Building</option>
                  <option value="Residential">Residential House</option>
                  <option value="Commercial">Commercial Plaza</option>
                  <option value="Shop">Retail Shop</option>
                  <option value="Office">Corporate Office</option>
                  <option value="Warehouse">Warehouse</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">City</label>
                <input
                  type="text"
                  required
                  placeholder="Karachi, Lahore, etc."
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">Number of Floors</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={form.floors}
                  onChange={(e) => setForm({ ...form, floors: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">Total Units Count</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={form.totalUnits}
                  onChange={(e) => setForm({ ...form, totalUnits: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#355b60] mb-1">Complete Street Address</label>
              <input
                type="text"
                required
                placeholder="e.g. Plot 13-D, Rashid Minhas Road, Gulshan"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#355b60] mb-1">Description / Notes</label>
              <textarea
                rows={3}
                placeholder="Property details, amenities, electricity consumer numbers..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none resize-none"
              />
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-[#edf3f3]">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-[#dce6e7] text-xs font-bold text-[#567579]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="px-5 py-2.5 rounded-xl bg-[#0b2e33] text-white text-xs font-bold hover:bg-[#15464c] transition"
              >
                {busy ? 'Saving...' : 'Save Property'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
