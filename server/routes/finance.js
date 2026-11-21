import express from 'express';
import { getModel } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// GET /api/finance/summary - High level accounting stats
router.get('/summary', authenticateToken, async (req, res) => {
  try {
    const RentInvoices = getModel('rentInvoices');
    const Payments = getModel('payments');
    const Expenses = getModel('expenses');

    const orgId = req.user.organizationId;
    const filter = orgId ? { organizationId: orgId } : {};

    const invoices = await RentInvoices.find(filter);
    const payments = await Payments.find(filter);
    const expenses = await Expenses.find(filter);

    const totalInvoicedRent = invoices.reduce((sum, inv) => sum + (Number(inv.totalAmount) || 0), 0);
    const totalCollected = payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    const outstandingRent = invoices.reduce((sum, inv) => sum + (Number(inv.outstandingBalance) || 0), 0);
    const totalExpenses = expenses.reduce((sum, exp) => sum + (Number(exp.amount) || 0), 0);
    const netIncome = totalCollected - totalExpenses;

    const collectionRate = totalInvoicedRent > 0 ? Math.round((totalCollected / totalInvoicedRent) * 100) : 0;

    res.json({
      totalInvoicedRent,
      totalCollected,
      outstandingRent,
      totalExpenses,
      netIncome,
      collectionRate,
      invoiceCount: invoices.length,
      paidCount: invoices.filter((i) => i.paymentStatus === 'Paid').length,
      pendingCount: invoices.filter((i) => i.paymentStatus === 'Pending' || i.paymentStatus === 'Overdue').length,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/finance/invoices - List invoices
router.get('/invoices', authenticateToken, async (req, res) => {
  try {
    const RentInvoices = getModel('rentInvoices');
    const Properties = getModel('properties');
    const Units = getModel('units');
    const Tenants = getModel('tenants');

    const orgId = req.user.organizationId;
    let list = await RentInvoices.find(orgId ? { organizationId: orgId } : {});

    // For tenant role: only see their own invoices
    if (req.currentRole === 'tenant') {
      const myTenant = await Tenants.findOne({ email: req.user.email });
      if (myTenant) {
        list = list.filter((inv) => String(inv.tenantId) === String(myTenant._id));
      }
    }

    const properties = await Properties.find(orgId ? { organizationId: orgId } : {});
    const units = await Units.find(orgId ? { organizationId: orgId } : {});
    const tenants = await Tenants.find(orgId ? { organizationId: orgId } : {});

    const enriched = list.map((inv) => {
      const prop = properties.find((p) => String(p._id) === String(inv.propertyId));
      const unit = units.find((u) => String(u._id) === String(inv.unitId));
      const tenant = tenants.find((t) => String(t._id) === String(inv.tenantId));
      return {
        ...inv,
        propertyName: prop?.name || 'Property',
        unitNumber: unit?.unitNumber || 'Unit',
        tenantName: tenant?.name || 'Tenant',
        tenantPhone: tenant?.phone || '',
      };
    });

    enriched.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json({ invoices: enriched });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/finance/invoices/generate-monthly - Auto generate invoices for occupied units
router.post('/invoices/generate-monthly', authenticateToken, async (req, res) => {
  try {
    const { billingPeriod = 'November 2026', dueDate } = req.body;
    const orgId = req.user.organizationId;

    const Units = getModel('units');
    const Tenants = getModel('tenants');
    const RentInvoices = getModel('rentInvoices');
    const ActivityLogs = getModel('activityLogs');

    const occupiedUnits = (await Units.find(orgId ? { organizationId: orgId } : {})).filter(
      (u) => u.status === 'Occupied' && (u.currentTenantId || u.monthlyRent > 0)
    );

    let generatedCount = 0;
    const errors = [];

    for (const unit of occupiedUnits) {
      // Prevent duplicate invoice for the same unit & billing period
      const existing = await RentInvoices.findOne({
        unitId: unit._id,
        billingPeriod,
      });

      if (existing) {
        continue;
      }

      const tenant = unit.currentTenantId ? await Tenants.findById(unit.currentTenantId) : null;
      const rentAmount = Number(unit.monthlyRent) || 30000;
      const invNum = `INV-${Date.now().toString().slice(-6)}-${unit.unitNumber}`;

      await RentInvoices.create({
        invoiceNumber: invNum,
        organizationId: orgId,
        propertyId: unit.propertyId,
        unitId: unit._id,
        tenantId: tenant ? tenant._id : null,
        billingPeriod,
        rentAmount,
        additionalCharges: 0,
        lateFees: 0,
        totalAmount: rentAmount,
        amountPaid: 0,
        outstandingBalance: rentAmount,
        dueDate: dueDate || new Date(Date.now() + 10 * 86400000).toISOString().split('T')[0],
        paymentStatus: 'Pending',
        createdAt: new Date().toISOString(),
      });

      generatedCount++;
    }

    await ActivityLogs.create({
      organizationId: orgId,
      userId: req.user._id,
      userName: req.user.name,
      action: 'Invoices Generated',
      targetType: 'Finance',
      description: `Generated ${generatedCount} rent invoices for ${billingPeriod}`,
      timestamp: new Date().toISOString(),
    });

    res.json({
      message: `Generated ${generatedCount} rent invoices for ${billingPeriod}.`,
      generatedCount,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/finance/payments - Record a payment
router.post('/payments', authenticateToken, async (req, res) => {
  try {
    const { invoiceId, amount, paymentMethod = 'Cash', paymentDate, notes = '', referenceNo } = req.body;

    if (!invoiceId || !amount || Number(amount) <= 0) {
      return res.status(400).json({ message: 'Valid invoice ID and payment amount are required.' });
    }

    const RentInvoices = getModel('rentInvoices');
    const Payments = getModel('payments');
    const ActivityLogs = getModel('activityLogs');
    const Notifications = getModel('notifications');

    const invoice = await RentInvoices.findById(invoiceId);
    if (!invoice) return res.status(404).json({ message: 'Invoice not found.' });

    const payAmount = Number(amount);
    const currentPaid = Number(invoice.amountPaid) || 0;
    const newAmountPaid = currentPaid + payAmount;
    const totalAmount = Number(invoice.totalAmount) || 0;
    const newOutstanding = Math.max(0, totalAmount - newAmountPaid);

    let newStatus = 'Partially Paid';
    if (newOutstanding <= 0) {
      newStatus = 'Paid';
    }

    // Update invoice
    await RentInvoices.findByIdAndUpdate(invoice._id, {
      amountPaid: newAmountPaid,
      outstandingBalance: newOutstanding,
      paymentStatus: newStatus,
    });

    const receiptNo = `REC-${Date.now().toString().slice(-6)}`;
    const payment = await Payments.create({
      paymentReference: referenceNo || `TXN-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
      invoiceId: invoice._id,
      organizationId: invoice.organizationId || req.user.organizationId,
      propertyId: invoice.propertyId,
      unitId: invoice.unitId,
      tenantId: invoice.tenantId,
      amount: payAmount,
      paymentDate: paymentDate || new Date().toISOString().split('T')[0],
      paymentMethod, // Cash, Bank Transfer, Cheque, Online
      recordedBy: req.user.name,
      receiptNumber: receiptNo,
      notes,
      createdAt: new Date().toISOString(),
    });

    // Notify tenant if tenant exists
    if (invoice.tenantId) {
      await Notifications.create({
        userId: invoice.tenantId,
        organizationId: invoice.organizationId,
        title: 'Payment Received',
        message: `Your payment of Rs. ${payAmount.toLocaleString()} has been recorded. Receipt: ${receiptNo}.`,
        type: 'Payment Recorded',
        read: false,
        createdAt: new Date().toISOString(),
      });
    }

    // Log Activity
    await ActivityLogs.create({
      organizationId: req.user.organizationId,
      userId: req.user._id,
      userName: req.user.name,
      action: 'Payment Recorded',
      targetType: 'Payment',
      targetId: payment._id,
      description: `Recorded Rs. ${payAmount.toLocaleString()} (${paymentMethod}) for Invoice #${invoice.invoiceNumber}`,
      timestamp: new Date().toISOString(),
    });

    res.status(201).json({
      message: 'Payment recorded successfully.',
      payment,
      updatedInvoice: {
        ...invoice,
        amountPaid: newAmountPaid,
        outstandingBalance: newOutstanding,
        paymentStatus: newStatus,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/finance/payments - List all payment history
router.get('/payments', authenticateToken, async (req, res) => {
  try {
    const Payments = getModel('payments');
    const Tenants = getModel('tenants');
    const Properties = getModel('properties');
    const Units = getModel('units');

    const orgId = req.user.organizationId;
    let payments = await Payments.find(orgId ? { organizationId: orgId } : {});

    if (req.currentRole === 'tenant') {
      const myTenant = await Tenants.findOne({ email: req.user.email });
      if (myTenant) {
        payments = payments.filter((p) => String(p.tenantId) === String(myTenant._id));
      }
    }

    const tenants = await Tenants.find(orgId ? { organizationId: orgId } : {});
    const properties = await Properties.find(orgId ? { organizationId: orgId } : {});
    const units = await Units.find(orgId ? { organizationId: orgId } : {});

    const enriched = payments.map((p) => {
      const tenant = tenants.find((t) => String(t._id) === String(p.tenantId));
      const prop = properties.find((pr) => String(pr._id) === String(p.propertyId));
      const unit = units.find((u) => String(u._id) === String(p.unitId));
      return {
        ...p,
        tenantName: tenant?.name || 'Tenant',
        propertyName: prop?.name || 'Property',
        unitNumber: unit?.unitNumber || 'Unit',
      };
    });

    enriched.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json({ payments: enriched });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/finance/expenses - List expenses
router.get('/expenses', authenticateToken, async (req, res) => {
  try {
    const Expenses = getModel('expenses');
    const Properties = getModel('properties');

    const orgId = req.user.organizationId;
    const expenses = await Expenses.find(orgId ? { organizationId: orgId } : {});
    const properties = await Properties.find(orgId ? { organizationId: orgId } : {});

    const enriched = expenses.map((exp) => {
      const prop = properties.find((p) => String(p._id) === String(exp.propertyId));
      return {
        ...exp,
        propertyName: prop?.name || 'General Portfolio',
      };
    });

    enriched.sort((a, b) => new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt));
    res.json({ expenses: enriched });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/finance/expenses - Add an expense
router.post('/expenses', authenticateToken, async (req, res) => {
  try {
    const { propertyId, unitId, category, amount, date, paymentMethod = 'Cash', vendor = '', description = '' } = req.body;

    if (!category || !amount || Number(amount) <= 0) {
      return res.status(400).json({ message: 'Category and valid amount are required.' });
    }

    const Expenses = getModel('expenses');
    const ActivityLogs = getModel('activityLogs');
    const orgId = req.user.organizationId;

    const newExpense = await Expenses.create({
      organizationId: orgId,
      propertyId: propertyId || null,
      unitId: unitId || null,
      category, // Electricity, Water, Gas, Cleaning, Repairs, Security, Taxes, etc.
      amount: Number(amount),
      date: date || new Date().toISOString().split('T')[0],
      paymentMethod,
      vendor: vendor.trim(),
      description: description.trim(),
      recordedBy: req.user.name,
      createdAt: new Date().toISOString(),
    });

    await ActivityLogs.create({
      organizationId: orgId,
      userId: req.user._id,
      userName: req.user.name,
      action: 'Expense Recorded',
      targetType: 'Expense',
      targetId: newExpense._id,
      description: `Recorded Rs. ${Number(amount).toLocaleString()} for ${category}`,
      timestamp: new Date().toISOString(),
    });

    res.status(201).json({ message: 'Expense recorded successfully.', expense: newExpense });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/finance/expenses/:id
router.delete('/expenses/:id', authenticateToken, async (req, res) => {
  try {
    const Expenses = getModel('expenses');
    const deleted = await Expenses.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Expense not found.' });

    res.json({ message: 'Expense deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
