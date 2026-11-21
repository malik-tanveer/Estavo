import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Building2, Plus, ArrowLeft, Trash2, Home, CheckCircle2, AlertCircle, X } from 'lucide-react';
import api from '../../api/client';

export default function PropertyDetailPage() {
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const [unitForm, setUnitForm] = useState({
    unitNumber: '',
    type: '2 Bedroom',
    floor: '1',
    bedrooms: '2',
    bathrooms: '2',
    areaSqFt: '1100',
    monthlyRent: '35000',
    securityDeposit: '70000',
    status: 'Vacant',
  });
  const [busy, setBusy] = useState(false);

  const loadData = async () => {
    try {
      const res = await api.getProperty(id);
      setProperty(res.property);
      setUnits(res.units || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const handleAddUnit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.addUnit(id, unitForm);
      setModalOpen(false);
      setUnitForm({
        unitNumber: '',
        type: '2 Bedroom',
        floor: '1',
        bedrooms: '2',
        bathrooms: '2',
        areaSqFt: '1100',
        monthlyRent: '35000',
        securityDeposit: '70000',
        status: 'Vacant',
      });
      loadData();
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteUnit = async (unitId) => {
    if (!window.confirm('Delete this unit?')) return;
    try {
      await api.deleteUnit(unitId);
      loadData();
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

  if (!property) {
    return (
      <div className="text-center py-20">
        <p className="text-sm text-[#749093]">Property not found.</p>
        <Link to="/app/properties" className="text-xs font-bold text-[#0b2e33] underline mt-2 block">
          Back to Properties
        </Link>
      </div>
    );
  }

  const occupiedCount = units.filter((u) => u.status === 'Occupied').length;
  const vacantCount = units.filter((u) => u.status === 'Vacant').length;

  return (
    <div className="space-y-6">
      <Link
        to="/app/properties"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#55787c] hover:text-[#0b2e33] transition"
      >
        <ArrowLeft size={14} /> Back to All Properties
      </Link>

      {/* Property Header */}
      <div className="bg-white p-6 rounded-3xl border border-[#e2eded] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#477a80]">{property.category}</span>
          <h1 className="font-['Manrope'] text-2xl sm:text-3xl font-extrabold text-[#0b2e33] mt-0.5">
            {property.name}
          </h1>
          <p className="text-xs text-[#709195] mt-0.5">
            {property.address}, {property.city} • Ref: {property.referenceId}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right text-xs pr-4 border-r border-[#edf3f3]">
            <b className="text-sm font-['Manrope'] block text-[#0b2e33]">{units.length} Units</b>
            <span className="text-emerald-600 font-semibold">{occupiedCount} Occupied</span> • <span className="text-[#709195]">{vacantCount} Vacant</span>
          </div>

          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0b2e33] text-white text-xs font-bold hover:bg-[#15464c] transition shadow-sm"
          >
            <Plus size={15} /> Add Unit
          </button>
        </div>
      </div>

      {/* Units Table */}
      <div className="bg-white rounded-3xl border border-[#e2eded] overflow-hidden shadow-sm">
        <div className="p-5 border-b border-[#edf3f3] flex justify-between items-center">
          <h2 className="font-['Manrope'] font-bold text-sm text-[#0b2e33]">Building Units Directory</h2>
          <span className="text-xs text-[#74979a]">{units.length} total units configured</span>
        </div>

        {units.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#527478]">
              <thead className="bg-[#f8fbfb] text-[10px] font-bold uppercase tracking-wider text-[#7a9b9e] border-b border-[#edf3f3]">
                <tr>
                  <th className="py-3 px-5">Unit #</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Floor</th>
                  <th className="py-3 px-4">Monthly Rent</th>
                  <th className="py-3 px-4">Current Tenant</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf3f3]">
                {units.map((unit) => (
                  <tr key={unit._id} className="hover:bg-[#f9fcfe] transition">
                    <td className="py-3.5 px-5 font-bold text-[#0b2e33]">{unit.unitNumber}</td>
                    <td className="py-3.5 px-4">{unit.type}</td>
                    <td className="py-3.5 px-4">{unit.floor === 0 ? 'Ground' : `Floor ${unit.floor}`}</td>
                    <td className="py-3.5 px-4 font-bold text-[#0b2e33]">
                      Rs. {Number(unit.monthlyRent).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4">
                      {unit.tenant ? (
                        <div>
                          <b className="text-[#0b2e33]">{unit.tenant.name}</b>
                          <span className="block text-[10px] text-[#78999d]">{unit.tenant.phone}</span>
                        </div>
                      ) : (
                        <span className="text-[#96aeb0] italic">—</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        unit.status === 'Occupied'
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-gray-100 text-gray-700'
                      }`}>
                        {unit.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleDeleteUnit(unit._id)}
                        className="p-1 rounded text-red-400 hover:text-red-600 hover:bg-red-50"
                        title="Delete Unit"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-16 p-6">
            <Home size={36} className="mx-auto text-[#7a9ea1] mb-2" />
            <h4 className="font-bold text-sm text-[#0b2e33]">No units added to this property yet</h4>
            <p className="text-xs text-[#709195] mt-1">Add flats, shops, or offices to start generating rent.</p>
            <button
              onClick={() => setModalOpen(true)}
              className="mt-3 px-4 py-2 rounded-xl bg-[#0b2e33] text-white text-xs font-bold"
            >
              Add First Unit
            </button>
          </div>
        )}
      </div>

      {/* Add Unit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <form
            onSubmit={handleAddUnit}
            className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-[#e2eded] space-y-4"
          >
            <div className="flex justify-between items-center border-b border-[#edf3f3] pb-3">
              <h3 className="font-['Manrope'] font-bold text-lg text-[#0b2e33]">Add Unit to {property.name}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="text-[#6e8e92]">
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">Unit Number</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. A-101, Shop # 3"
                  value={unitForm.unitNumber}
                  onChange={(e) => setUnitForm({ ...unitForm, unitNumber: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">Unit Type</label>
                <select
                  value={unitForm.type}
                  onChange={(e) => setUnitForm({ ...unitForm, type: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none bg-white"
                >
                  <option value="1 Bedroom">1 Bedroom</option>
                  <option value="2 Bedroom">2 Bedroom</option>
                  <option value="3 Bedroom">3 Bedroom</option>
                  <option value="Studio">Studio</option>
                  <option value="Shop">Retail Shop</option>
                  <option value="Office">Office</option>
                  <option value="Warehouse">Warehouse</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">Floor Level</label>
                <input
                  type="number"
                  min="0"
                  required
                  placeholder="0 for Ground"
                  value={unitForm.floor}
                  onChange={(e) => setUnitForm({ ...unitForm, floor: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">Area (Sq. Ft)</label>
                <input
                  type="number"
                  placeholder="1100"
                  value={unitForm.areaSqFt}
                  onChange={(e) => setUnitForm({ ...unitForm, areaSqFt: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">Monthly Rent (PKR)</label>
                <input
                  type="number"
                  required
                  placeholder="35000"
                  value={unitForm.monthlyRent}
                  onChange={(e) => setUnitForm({ ...unitForm, monthlyRent: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">Security Deposit</label>
                <input
                  type="number"
                  placeholder="70000"
                  value={unitForm.securityDeposit}
                  onChange={(e) => setUnitForm({ ...unitForm, securityDeposit: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none"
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
                {busy ? 'Adding...' : 'Save Unit'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
