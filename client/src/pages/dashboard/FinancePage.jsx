import React, { useEffect, useState } from 'react';
import {
  CreditCard,
  Plus,
  Search,
  DollarSign,
  Calendar,
  Download,
  AlertTriangle,
  CheckCircle2,
  Printer,
  X,
  FileText,
} from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function FinancePage() {
  const { organization } = useAuth();

  const [activeTab, setActiveTab] = useState('invoices'); // invoices, payments, expenses
  const [summary, setSummary] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [payments, setPayments] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [paymentForm, setPaymentForm] = useState({
    amount: '',
    paymentMethod: 'Bank Transfer',
    paymentDate: new Date().toISOString().split('T')[0],
    referenceNo: '',
    notes: '',
  });

  const [generateModalOpen, setGenerateModalOpen] = useState(false);
  const [billingPeriod, setBillingPeriod] = useState('November 2026');

  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [expenseForm, setExpenseForm] = useState({
    propertyId: '',
    category: 'Electricity',
    amount: '',
    vendor: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
  });

  const [receiptModal, setReceiptModal] = useState(null);
  const [busy, setBusy] = useState(false);

  const loadAll = async () => {
    try {
      const [sumRes, invRes, payRes, expRes, propRes] = await Promise.all([
        api.getFinanceSummary().catch(() => ({})),
        api.getInvoices().catch(() => ({ invoices: [] })),
        api.getPayments().catch(() => ({ payments: [] })),
        api.getExpenses().catch(() => ({ expenses: [] })),
        api.getProperties().catch(() => ({ properties: [] })),
      ]);
      setSummary(sumRes);
      setInvoices(invRes.invoices || []);
      setPayments(payRes.payments || []);
      setExpenses(expRes.expenses || []);
      setProperties(propRes.properties || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleGenerateInvoices = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api.generateMonthlyInvoices(billingPeriod);
      alert(res.message);
      setGenerateModalOpen(false);
      loadAll();
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleOpenPayment = (inv) => {
    setSelectedInvoice(inv);
    setPaymentForm({
      amount: String(inv.outstandingBalance || inv.totalAmount),
      paymentMethod: 'Bank Transfer',
      paymentDate: new Date().toISOString().split('T')[0],
      referenceNo: `TXN-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
      notes: '',
    });
    setPaymentModalOpen(true);
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    if (!selectedInvoice) return;
    setBusy(true);
    try {
      const res = await api.recordPayment({
        invoiceId: selectedInvoice._id,
        amount: Number(paymentForm.amount),
        paymentMethod: paymentForm.paymentMethod,
        paymentDate: paymentForm.paymentDate,
        referenceNo: paymentForm.referenceNo,
        notes: paymentForm.notes,
      });
      setPaymentModalOpen(false);
      loadAll();
      // Open receipt preview
      setReceiptModal({
        payment: res.payment,
        invoice: selectedInvoice,
        org: organization,
      });
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleSaveExpense = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.createExpense(expenseForm);
      setExpenseModalOpen(false);
      setExpenseForm({
        propertyId: '',
        category: 'Electricity',
        amount: '',
        vendor: '',
        description: '',
        date: new Date().toISOString().split('T')[0],
      });
      loadAll();
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#477a80]">FINANCIAL ACCOUNTING</span>
          <h1 className="font-['Manrope'] text-2xl sm:text-3xl font-extrabold text-[#0b2e33] mt-0.5">
            Rent Ledger & Expenses
          </h1>
          <p className="text-xs text-[#6e8e92]">
            Monthly rent generation, payment allocations, cash & bank confirmations, and receipts
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setGenerateModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0b2e33] text-white text-xs font-bold hover:bg-[#15464c] transition shadow-sm"
          >
            <Calendar size={15} /> Generate Monthly Rent
          </button>
          <button
            onClick={() => setExpenseModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#d6e5e6] bg-white text-[#2a565b] text-xs font-bold hover:bg-[#f6f9f9] transition"
          >
            <Plus size={15} /> Record Expense
          </button>
        </div>
      </div>

      {/* Top Financial KPI Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="p-4 rounded-2xl bg-white border border-[#e2eded] shadow-sm">
          <span className="text-[10px] uppercase font-bold text-[#76989c]">Total Invoiced Rent</span>
          <div className="font-['Manrope'] text-xl font-extrabold text-[#0b2e33] mt-1">
            Rs. {(summary?.totalInvoicedRent || 0).toLocaleString()}
          </div>
          <span className="text-[10px] text-[#76989c] block mt-0.5">{summary?.invoiceCount || 0} Invoices</span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#e2eded] shadow-sm">
          <span className="text-[10px] uppercase font-bold text-[#76989c]">Collected Payments</span>
          <div className="font-['Manrope'] text-xl font-extrabold text-emerald-600 mt-1">
            Rs. {(summary?.totalCollected || 0).toLocaleString()}
          </div>
          <span className="text-[10px] text-emerald-600 font-semibold block mt-0.5">
            {summary?.collectionRate || 0}% Collection Rate
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#e2eded] shadow-sm">
          <span className="text-[10px] uppercase font-bold text-[#76989c]">Outstanding Rent</span>
          <div className="font-['Manrope'] text-xl font-extrabold text-amber-600 mt-1">
            Rs. {(summary?.outstandingRent || 0).toLocaleString()}
          </div>
          <span className="text-[10px] text-amber-600 font-semibold block mt-0.5">
            {summary?.pendingCount || 0} Pending
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#e2eded] shadow-sm">
          <span className="text-[10px] uppercase font-bold text-[#76989c]">Total Expenses</span>
          <div className="font-['Manrope'] text-xl font-extrabold text-red-500 mt-1">
            Rs. {(summary?.totalExpenses || 0).toLocaleString()}
          </div>
          <span className="text-[10px] text-[#76989c] block mt-0.5">K-Electric, Water, Lift</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#0b2e33] text-white shadow-sm col-span-2 lg:col-span-1">
          <span className="text-[10px] uppercase font-bold text-[#8fe2eb]">Net Operating Income</span>
          <div className="font-['Manrope'] text-xl font-extrabold text-white mt-1">
            Rs. {(summary?.netIncome || 0).toLocaleString()}
          </div>
          <span className="text-[10px] text-[#a4c9cc] block mt-0.5">Collected Cash - Expenses</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#e2eded] gap-2">
        {[
          { id: 'invoices', label: `Rent Invoices (${invoices.length})` },
          { id: 'payments', label: `Collection Records (${payments.length})` },
          { id: 'expenses', label: `Property Expenses (${expenses.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 font-bold text-xs transition border-b-2 ${
              activeTab === tab.id
                ? 'border-[#0b2e33] text-[#0b2e33]'
                : 'border-transparent text-[#6e8f93] hover:text-[#0b2e33]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: RENT INVOICES */}
      {activeTab === 'invoices' && (
        <div className="bg-white rounded-3xl border border-[#e2eded] overflow-hidden shadow-sm">
          {invoices.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-[#527478]">
                <thead className="bg-[#f8fbfb] text-[10px] font-bold uppercase tracking-wider text-[#7a9b9e] border-b border-[#edf3f3]">
                  <tr>
                    <th className="py-3 px-5">Invoice #</th>
                    <th className="py-3 px-4">Period</th>
                    <th className="py-3 px-4">Property & Unit</th>
                    <th className="py-3 px-4">Tenant</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Balance Due</th>
                    <th className="py-3 px-4">Due Date</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#edf3f3]">
                  {invoices.map((inv) => (
                    <tr key={inv._id} className="hover:bg-[#f9fcfe] transition">
                      <td className="py-3.5 px-5 font-mono font-bold text-[#0b2e33]">{inv.invoiceNumber}</td>
                      <td className="py-3.5 px-4 font-semibold">{inv.billingPeriod}</td>
                      <td className="py-3.5 px-4">
                        <b className="text-[#0b2e33] block">{inv.unitNumber}</b>
                        <span className="text-[10px] text-[#78999d]">{inv.propertyName}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <b>{inv.tenantName}</b>
                        <span className="block text-[10px] text-[#78999d]">{inv.tenantPhone}</span>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-[#0b2e33]">
                        Rs. {Number(inv.totalAmount).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-amber-600">
                        Rs. {Number(inv.outstandingBalance).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4">{inv.dueDate}</td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          inv.paymentStatus === 'Paid'
                            ? 'bg-emerald-50 text-emerald-800'
                            : inv.paymentStatus === 'Partially Paid'
                            ? 'bg-blue-50 text-blue-800'
                            : inv.paymentStatus === 'Overdue'
                            ? 'bg-red-50 text-red-700'
                            : 'bg-amber-50 text-amber-800'
                        }`}>
                          {inv.paymentStatus}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {inv.paymentStatus !== 'Paid' && (
                          <button
                            onClick={() => handleOpenPayment(inv)}
                            className="px-3 py-1.5 rounded-xl bg-[#0b2e33] text-white font-bold text-[11px] hover:bg-[#15464c] transition"
                          >
                            Record Payment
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
              <CreditCard size={36} className="mx-auto text-[#799ea1] mb-2" />
              <h4 className="font-bold text-sm text-[#0b2e33]">No rent invoices generated</h4>
              <p className="text-xs text-[#6e8e92] mt-1">Generate invoices for this month with one click.</p>
              <button
                onClick={() => setGenerateModalOpen(true)}
                className="mt-3 px-4 py-2 rounded-xl bg-[#0b2e33] text-white text-xs font-bold"
              >
                Generate Monthly Rent
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PAYMENTS */}
      {activeTab === 'payments' && (
        <div className="bg-white rounded-3xl border border-[#e2eded] overflow-hidden shadow-sm">
          {payments.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-[#527478]">
                <thead className="bg-[#f8fbfb] text-[10px] font-bold uppercase tracking-wider text-[#7a9b9e] border-b border-[#edf3f3]">
                  <tr>
                    <th className="py-3 px-5">Receipt #</th>
                    <th className="py-3 px-4">Txn Ref</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Tenant</th>
                    <th className="py-3 px-4">Property & Unit</th>
                    <th className="py-3 px-4">Method</th>
                    <th className="py-3 px-4">Amount Paid</th>
                    <th className="py-3 px-4 text-right">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#edf3f3]">
                  {payments.map((p) => (
                    <tr key={p._id} className="hover:bg-[#f9fcfe] transition">
                      <td className="py-3.5 px-5 font-mono font-bold text-[#0b2e33]">{p.receiptNumber}</td>
                      <td className="py-3.5 px-4 font-mono text-[11px]">{p.paymentReference}</td>
                      <td className="py-3.5 px-4">{p.paymentDate}</td>
                      <td className="py-3.5 px-4 font-semibold text-[#0b2e33]">{p.tenantName}</td>
                      <td className="py-3.5 px-4">
                        <b>{p.unitNumber}</b> • {p.propertyName}
                      </td>
                      <td className="py-3.5 px-4 font-medium">{p.paymentMethod}</td>
                      <td className="py-3.5 px-4 font-bold text-emerald-600">
                        Rs. {Number(p.amount).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => setReceiptModal({ payment: p, org: organization })}
                          className="px-2.5 py-1 rounded-lg border border-[#d6e5e6] text-[#2c5b60] hover:bg-[#f5f8f8] text-[11px] font-semibold"
                        >
                          View Receipt
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-16 text-xs text-[#719295]">No payments recorded yet.</div>
          )}
        </div>
      )}

      {/* TAB 3: EXPENSES */}
      {activeTab === 'expenses' && (
        <div className="bg-white rounded-3xl border border-[#e2eded] overflow-hidden shadow-sm">
          {expenses.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-[#527478]">
                <thead className="bg-[#f8fbfb] text-[10px] font-bold uppercase tracking-wider text-[#7a9b9e] border-b border-[#edf3f3]">
                  <tr>
                    <th className="py-3 px-5">Date</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Property</th>
                    <th className="py-3 px-4">Vendor / Payee</th>
                    <th className="py-3 px-4">Description</th>
                    <th className="py-3 px-4 text-right">Amount (PKR)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#edf3f3]">
                  {expenses.map((exp) => (
                    <tr key={exp._id} className="hover:bg-[#f9fcfe] transition">
                      <td className="py-3.5 px-5">{exp.date}</td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded bg-[#f3f8f8] font-bold text-[#0b2e33]">
                          {exp.category}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-[#0b2e33]">{exp.propertyName}</td>
                      <td className="py-3.5 px-4">{exp.vendor || '—'}</td>
                      <td className="py-3.5 px-4 text-[#6e8e92]">{exp.description}</td>
                      <td className="py-3.5 px-4 text-right font-bold text-red-500">
                        -Rs. {Number(exp.amount).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-16 text-xs text-[#719295]">No expenses recorded yet.</div>
          )}
        </div>
      )}

      {/* GENERATE MONTHLY INVOICES MODAL */}
      {generateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <form
            onSubmit={handleGenerateInvoices}
            className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-[#e2eded] space-y-4"
          >
            <div className="flex justify-between items-center border-b border-[#edf3f3] pb-3">
              <h3 className="font-['Manrope'] font-bold text-lg text-[#0b2e33]">Generate Monthly Rent</h3>
              <button type="button" onClick={() => setGenerateModalOpen(false)} className="text-[#6e8e92]">
                <X size={18} />
              </button>
            </div>

            <p className="text-xs text-[#6e8e92] leading-relaxed">
              This will automatically create monthly rent invoices for all currently occupied units and active tenant leases.
            </p>

            <div>
              <label className="block text-xs font-bold text-[#355b60] mb-1">Billing Period</label>
              <input
                type="text"
                required
                placeholder="e.g. November 2026"
                value={billingPeriod}
                onChange={(e) => setBillingPeriod(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none"
              />
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-[#edf3f3]">
              <button
                type="button"
                onClick={() => setGenerateModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#dce6e7] text-xs font-bold text-[#567579]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="px-5 py-2 rounded-xl bg-[#0b2e33] text-white text-xs font-bold hover:bg-[#15464c] transition"
              >
                {busy ? 'Generating...' : 'Generate Invoices'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* RECORD PAYMENT MODAL */}
      {paymentModalOpen && selectedInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <form
            onSubmit={handleRecordPayment}
            className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-[#e2eded] space-y-4"
          >
            <div className="flex justify-between items-center border-b border-[#edf3f3] pb-3">
              <div>
                <h3 className="font-['Manrope'] font-bold text-lg text-[#0b2e33]">Record Rent Payment</h3>
                <span className="text-[11px] text-[#73979b]">Invoice #{selectedInvoice.invoiceNumber}</span>
              </div>
              <button type="button" onClick={() => setPaymentModalOpen(false)} className="text-[#6e8e92]">
                <X size={18} />
              </button>
            </div>

            <div className="p-3 rounded-2xl bg-[#f8fbfb] text-xs space-y-1">
              <div className="flex justify-between">
                <span>Tenant:</span>
                <b>{selectedInvoice.tenantName}</b>
              </div>
              <div className="flex justify-between">
                <span>Unit:</span>
                <b>{selectedInvoice.unitNumber} ({selectedInvoice.propertyName})</b>
              </div>
              <div className="flex justify-between text-amber-700">
                <span>Outstanding Balance:</span>
                <b>Rs. {Number(selectedInvoice.outstandingBalance).toLocaleString()}</b>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#355b60] mb-1">Payment Amount (PKR)</label>
              <input
                type="number"
                required
                max={selectedInvoice.outstandingBalance}
                value={paymentForm.amount}
                onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none font-bold"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">Payment Method</label>
                <select
                  value={paymentForm.paymentMethod}
                  onChange={(e) => setPaymentForm({ ...paymentForm, paymentMethod: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none bg-white"
                >
                  <option value="Cash">Cash Confirmation</option>
                  <option value="Bank Transfer">Bank Transfer (Online)</option>
                  <option value="Cheque">Bank Cheque</option>
                  <option value="Online">Credit/Debit Card</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">Payment Date</label>
                <input
                  type="date"
                  value={paymentForm.paymentDate}
                  onChange={(e) => setPaymentForm({ ...paymentForm, paymentDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#355b60] mb-1">Transaction Ref / Cheque #</label>
              <input
                type="text"
                placeholder="e.g. Meezan Bank Ref 9841"
                value={paymentForm.referenceNo}
                onChange={(e) => setPaymentForm({ ...paymentForm, referenceNo: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none"
              />
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-[#edf3f3]">
              <button
                type="button"
                onClick={() => setPaymentModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#dce6e7] text-xs font-bold text-[#567579]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="px-5 py-2.5 rounded-xl bg-[#0b2e33] text-white text-xs font-bold hover:bg-[#15464c] transition"
              >
                {busy ? 'Confirming...' : 'Confirm & Issue Receipt'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* RECORD EXPENSE MODAL */}
      {expenseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <form
            onSubmit={handleSaveExpense}
            className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-[#e2eded] space-y-4"
          >
            <div className="flex justify-between items-center border-b border-[#edf3f3] pb-3">
              <h3 className="font-['Manrope'] font-bold text-lg text-[#0b2e33]">Record Property Expense</h3>
              <button type="button" onClick={() => setExpenseModalOpen(false)} className="text-[#6e8e92]">
                <X size={18} />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#355b60] mb-1">Select Property</label>
              <select
                required
                value={expenseForm.propertyId}
                onChange={(e) => setExpenseForm({ ...expenseForm, propertyId: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none bg-white"
              >
                <option value="">Select Building</option>
                {properties.map((p) => (
                  <option key={p._id} value={p._id}>{p.name}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">Expense Category</label>
                <select
                  value={expenseForm.category}
                  onChange={(e) => setExpenseForm({ ...expenseForm, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none bg-white"
                >
                  <option value="Electricity">Electricity (K-Electric/WAPDA)</option>
                  <option value="Water">Water Supply / Tanker</option>
                  <option value="Gas">Gas Bill</option>
                  <option value="Cleaning">Janitorial & Cleaning</option>
                  <option value="Repairs">Repairs & Maintenance</option>
                  <option value="Security">Security Guard Salary</option>
                  <option value="Lift">Elevator AMC Service</option>
                  <option value="Taxes">Property Tax</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">Amount (PKR)</label>
                <input
                  type="number"
                  required
                  placeholder="15000"
                  value={expenseForm.amount}
                  onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none font-bold"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#355b60] mb-1">Vendor / Payee</label>
              <input
                type="text"
                placeholder="e.g. K-Electric Consumer # 0400012345"
                value={expenseForm.vendor}
                onChange={(e) => setExpenseForm({ ...expenseForm, vendor: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#355b60] mb-1">Notes / Description</label>
              <textarea
                rows={2}
                placeholder="Stairs lighting & water pump bill..."
                value={expenseForm.description}
                onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none resize-none"
              />
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-[#edf3f3]">
              <button
                type="button"
                onClick={() => setExpenseModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#dce6e7] text-xs font-bold text-[#567579]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="px-5 py-2.5 rounded-xl bg-[#0b2e33] text-white text-xs font-bold hover:bg-[#15464c] transition"
              >
                {busy ? 'Saving...' : 'Save Expense'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* OFFICIAL PDF RENT RECEIPT MODAL */}
      {receiptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-[#e2eded] space-y-6">
            <div className="flex justify-between items-center border-b border-[#edf3f3] pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#3c787f]">ESTAVO Official Receipt</span>
              <button onClick={() => setReceiptModal(null)} className="text-[#6e8e92]">
                <X size={18} />
              </button>
            </div>

            {/* Printable Receipt Canvas */}
            <div className="border border-[#dce6e7] rounded-2xl p-6 bg-[#fafcfc] space-y-4" id="printable-receipt">
              <div className="flex justify-between items-start pb-3 border-b border-[#e2edee]">
                <div>
                  <h3 className="font-['Manrope'] font-extrabold text-xl text-[#0b2e33]">ESTAVO</h3>
                  <p className="text-[10px] text-[#73979b]">SOFOTONIC Property Cloud</p>
                  <p className="text-xs font-semibold text-[#18393d] mt-1">{organization?.name || 'Al-Razi Holdings'}</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold text-[#73979b]">Receipt Number</span>
                  <div className="font-mono font-bold text-sm text-[#0b2e33]">{receiptModal.payment.receiptNumber}</div>
                  <span className="text-[10px] text-[#73979b] block">Date: {receiptModal.payment.paymentDate}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-[10px] text-[#73979b] block uppercase">Received From:</span>
                  <b className="text-[#0b2e33]">{receiptModal.payment.tenantName || 'Tenant'}</b>
                </div>
                <div>
                  <span className="text-[10px] text-[#73979b] block uppercase">Payment Method:</span>
                  <b className="text-[#0b2e33]">{receiptModal.payment.paymentMethod}</b>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white border border-[#e2edee] flex justify-between items-center text-xs">
                <div>
                  <b>Amount Received:</b>
                  <span className="block text-[10px] text-[#73979b]">Ref: {receiptModal.payment.paymentReference}</span>
                </div>
                <div className="font-['Manrope'] font-extrabold text-lg text-emerald-600">
                  Rs. {Number(receiptModal.payment.amount).toLocaleString()}
                </div>
              </div>

              <div className="text-center text-[10px] text-[#73979b] pt-2 border-t border-[#e2edee]">
                This is a computer generated receipt from ESTAVO by SOFOTONIC. No physical signature required.
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => window.print()}
                className="flex-1 py-3 rounded-xl bg-[#0b2e33] text-white font-bold text-xs hover:bg-[#15464c] transition flex items-center justify-center gap-1.5 shadow"
              >
                <Printer size={15} /> Print / Save PDF
              </button>
              <button
                onClick={() => setReceiptModal(null)}
                className="px-5 py-3 rounded-xl border border-[#dce6e7] text-xs font-bold text-[#567579]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
