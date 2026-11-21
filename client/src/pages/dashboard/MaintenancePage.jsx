import React, { useEffect, useState } from 'react';
import { Wrench, Plus, CheckCircle2, Clock, AlertTriangle, UserCheck, DollarSign, X } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function MaintenancePage() {
  const { role, user } = useAuth();

  const [tickets, setTickets] = useState([]);
  const [properties, setProperties] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);

  // New Request Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [ticketForm, setTicketForm] = useState({
    propertyId: '',
    unitId: '',
    category: 'Plumbing',
    title: '',
    description: '',
    priority: 'Medium',
  });

  // Manage / Update modal
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [updateForm, setUpdateForm] = useState({
    status: '',
    assignedStaffId: '',
    estimatedCost: '',
    actualCost: '',
    completionNotes: '',
  });

  const [busy, setBusy] = useState(false);

  const loadData = async () => {
    try {
      const [mRes, pRes, sRes] = await Promise.all([
        api.getMaintenance(),
        api.getProperties(),
        api.getStaff().catch(() => ({ staff: [] })),
      ]);
      setTickets(mRes.maintenance || []);
      setProperties(pRes.properties || []);
      setStaffList(sRes.staff || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.createMaintenance(ticketForm);
      setModalOpen(false);
      setTicketForm({
        propertyId: '',
        unitId: '',
        category: 'Plumbing',
        title: '',
        description: '',
        priority: 'Medium',
      });
      loadData();
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setBusy(false);
    }
  };

  const openUpdateModal = (ticket) => {
    setSelectedTicket(ticket);
    setUpdateForm({
      status: ticket.status,
      assignedStaffId: ticket.assignedStaffId || '',
      estimatedCost: String(ticket.estimatedCost || 0),
      actualCost: String(ticket.actualCost || 0),
      completionNotes: ticket.completionNotes || '',
    });
  };

  const handleUpdateTicket = async (e) => {
    e.preventDefault();
    if (!selectedTicket) return;
    setBusy(true);
    try {
      await api.updateMaintenance(selectedTicket._id, updateForm);
      setSelectedTicket(null);
      loadData();
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setBusy(false);
    }
  };

  const priorityColors = {
    Emergency: 'bg-red-50 text-red-700 border-red-200',
    High: 'bg-amber-50 text-amber-700 border-amber-200',
    Medium: 'bg-blue-50 text-blue-700 border-blue-200',
    Low: 'bg-gray-50 text-gray-700 border-gray-200',
  };

  const statusColors = {
    New: 'bg-purple-50 text-purple-700',
    'Under Review': 'bg-amber-50 text-amber-700',
    Assigned: 'bg-blue-50 text-blue-700',
    'In Progress': 'bg-indigo-50 text-indigo-700',
    Completed: 'bg-emerald-50 text-emerald-700',
    Rejected: 'bg-red-50 text-red-700',
  };

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#477a80]">OPERATIONS & WORK ORDERS</span>
          <h1 className="font-['Manrope'] text-2xl sm:text-3xl font-extrabold text-[#0b2e33] mt-0.5">
            Maintenance & Repairs
          </h1>
          <p className="text-xs text-[#6e8e92]">
            Move tenant repair tickets from review to field staff assignment and completion
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0b2e33] text-white text-xs font-bold hover:bg-[#15464c] transition shadow-sm"
        >
          <Plus size={16} /> New Repair Ticket
        </button>
      </div>

      {/* Tickets List */}
      <div className="bg-white rounded-3xl border border-[#e2eded] overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-12 text-center text-xs text-[#73979b]">Loading maintenance tickets...</div>
        ) : tickets.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#527478]">
              <thead className="bg-[#f8fbfb] text-[10px] font-bold uppercase tracking-wider text-[#7a9b9e] border-b border-[#edf3f3]">
                <tr>
                  <th className="py-3 px-5">Issue Title</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Building & Unit</th>
                  <th className="py-3 px-4">Submitted By</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Assigned Staff</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf3f3]">
                {tickets.map((t) => (
                  <tr key={t._id} className="hover:bg-[#f9fcfe] transition">
                    <td className="py-3.5 px-5">
                      <b className="font-bold text-[#0b2e33] block">{t.title}</b>
                      <p className="text-[11px] text-[#719295] line-clamp-1 max-w-xs">{t.description}</p>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-[#0b2e33]">{t.category}</td>
                    <td className="py-3.5 px-4">
                      <b>{t.unitNumber}</b> • {t.propertyName}
                    </td>
                    <td className="py-3.5 px-4">{t.tenantName}</td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${priorityColors[t.priority] || ''}`}>
                        {t.priority}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-[#0b2e33]">
                      {t.staffName || 'Unassigned'}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${statusColors[t.status] || ''}`}>
                        {t.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => openUpdateModal(t)}
                        className="px-2.5 py-1 rounded-lg border border-[#d6e5e6] text-[#2c5b60] hover:bg-[#f5f8f8] text-[11px] font-semibold"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-16 p-6">
            <Wrench size={36} className="mx-auto text-[#799ea1] mb-2" />
            <h4 className="font-bold text-sm text-[#0b2e33]">No maintenance requests open</h4>
            <p className="text-xs text-[#6e8e92] mt-1">All buildings and units are operating smoothly.</p>
          </div>
        )}
      </div>

      {/* CREATE TICKET MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <form
            onSubmit={handleCreateTicket}
            className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-[#e2eded] space-y-4"
          >
            <div className="flex justify-between items-center border-b border-[#edf3f3] pb-3">
              <h3 className="font-['Manrope'] font-bold text-lg text-[#0b2e33]">Submit Repair Ticket</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="text-[#6e8e92]">
                <X size={18} />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#355b60] mb-1">Issue Category</label>
              <select
                value={ticketForm.category}
                onChange={(e) => setTicketForm({ ...ticketForm, category: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none bg-white"
              >
                <option value="Plumbing">Plumbing / Water Leakage</option>
                <option value="Electricity">Electricity / Wiring / AC</option>
                <option value="AC Repair">AC Service & Repair</option>
                <option value="Water Leakage">Ceiling / Wall Water Leakage</option>
                <option value="Painting">Painting & Plaster</option>
                <option value="Cleaning">Sanitation & Janitorial</option>
                <option value="Structural Issues">Carpentry & Structural</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#355b60] mb-1">Issue Title</label>
              <input
                type="text"
                required
                placeholder="e.g. Flush valve leak in washroom"
                value={ticketForm.title}
                onChange={(e) => setTicketForm({ ...ticketForm, title: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#355b60] mb-1">Priority</label>
              <select
                value={ticketForm.priority}
                onChange={(e) => setTicketForm({ ...ticketForm, priority: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none bg-white"
              >
                <option value="Emergency">Emergency (Immediate)</option>
                <option value="High">High Priority</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#355b60] mb-1">Detailed Description</label>
              <textarea
                rows={3}
                required
                placeholder="Explain the problem and exact location..."
                value={ticketForm.description}
                onChange={(e) => setTicketForm({ ...ticketForm, description: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none resize-none"
              />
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
                {busy ? 'Submitting...' : 'Submit Request'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MANAGE TICKET MODAL */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <form
            onSubmit={handleUpdateTicket}
            className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-[#e2eded] space-y-4"
          >
            <div className="flex justify-between items-center border-b border-[#edf3f3] pb-3">
              <div>
                <h3 className="font-['Manrope'] font-bold text-lg text-[#0b2e33]">Update Ticket</h3>
                <span className="text-[11px] text-[#73979b]">{selectedTicket.title}</span>
              </div>
              <button type="button" onClick={() => setSelectedTicket(null)} className="text-[#6e8e92]">
                <X size={18} />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#355b60] mb-1">Status Workflow</label>
              <select
                value={updateForm.status}
                onChange={(e) => setUpdateForm({ ...updateForm, status: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none bg-white font-bold"
              >
                <option value="New">New</option>
                <option value="Under Review">Under Review</option>
                <option value="Assigned">Assigned to Staff</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#355b60] mb-1">Assign Staff / Vendor</label>
              <select
                value={updateForm.assignedStaffId}
                onChange={(e) => setUpdateForm({ ...updateForm, assignedStaffId: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none bg-white"
              >
                <option value="">Unassigned</option>
                {staffList.map((s) => (
                  <option key={s._id} value={s._id}>{s.name} ({s.phone})</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">Estimated Cost</label>
                <input
                  type="number"
                  value={updateForm.estimatedCost}
                  onChange={(e) => setUpdateForm({ ...updateForm, estimatedCost: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">Actual Final Cost</label>
                <input
                  type="number"
                  value={updateForm.actualCost}
                  onChange={(e) => setUpdateForm({ ...updateForm, actualCost: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#355b60] mb-1">Completion Notes</label>
              <textarea
                rows={2}
                placeholder="Details of parts replaced or repair notes..."
                value={updateForm.completionNotes}
                onChange={(e) => setUpdateForm({ ...updateForm, completionNotes: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none resize-none"
              />
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-[#edf3f3]">
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="px-4 py-2 rounded-xl border border-[#dce6e7] text-xs font-bold text-[#567579]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="px-5 py-2 rounded-xl bg-[#0b2e33] text-white text-xs font-bold hover:bg-[#15464c] transition"
              >
                {busy ? 'Saving...' : 'Update Ticket'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
