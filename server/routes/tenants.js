import express from 'express';
import { getModel } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// GET /api/tenants - List all tenants with property & unit info
router.get('/', authenticateToken, async (req, res) => {
  try {
    const Tenants = getModel('tenants');
    const Properties = getModel('properties');
    const Units = getModel('units');

    const orgId = req.user.organizationId;
    const tenants = await Tenants.find(orgId ? { organizationId: orgId } : {});
    const properties = await Properties.find(orgId ? { organizationId: orgId } : {});
    const units = await Units.find(orgId ? { organizationId: orgId } : {});

    const enriched = tenants.map((tenant) => {
      const prop = properties.find((p) => String(p._id) === String(tenant.assignedPropertyId));
      const unit = units.find((u) => String(u._id) === String(tenant.assignedUnitId));
      return {
        ...tenant,
        propertyName: prop?.name || 'Unassigned',
        propertyCity: prop?.city || '',
        unitNumber: unit?.unitNumber || 'N/A',
        unitRent: unit?.monthlyRent || 0,
      };
    });

    res.json({ tenants: enriched });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/tenants/:id - Tenant detail with payment history and agreements
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const Tenants = getModel('tenants');
    const Properties = getModel('properties');
    const Units = getModel('units');
    const RentInvoices = getModel('rentInvoices');
    const Payments = getModel('payments');
    const Maintenance = getModel('maintenanceRequests');

    const tenant = await Tenants.findById(req.params.id);
    if (!tenant) return res.status(404).json({ message: 'Tenant not found.' });

    const property = tenant.assignedPropertyId ? await Properties.findById(tenant.assignedPropertyId) : null;
    const unit = tenant.assignedUnitId ? await Units.findById(tenant.assignedUnitId) : null;
    const invoices = await RentInvoices.find({ tenantId: tenant._id });
    const payments = await Payments.find({ tenantId: tenant._id });
    const maintenance = await Maintenance.find({ tenantId: tenant._id });

    res.json({
      tenant,
      property,
      unit,
      invoices,
      payments,
      maintenance,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/tenants - Register new tenant and assign unit
router.post('/', authenticateToken, async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      cnic,
      emergencyContactName,
      emergencyContactPhone,
      assignedPropertyId,
      assignedUnitId,
      moveInDate,
      securityDeposit = 0,
      leaseStartDate,
      leaseEndDate,
      monthlyRent,
    } = req.body;

    if (!name || !phone) {
      return res.status(400).json({ message: 'Tenant name and phone number are required.' });
    }

    const Tenants = getModel('tenants');
    const Units = getModel('units');
    const Leases = getModel('leases');
    const ActivityLogs = getModel('activityLogs');
    const orgId = req.user.organizationId;

    // Check if unit is already occupied
    if (assignedUnitId) {
      const targetUnit = await Units.findById(assignedUnitId);
      if (targetUnit && targetUnit.status === 'Occupied' && targetUnit.currentTenantId) {
        return res.status(400).json({ message: `Unit ${targetUnit.unitNumber} is already occupied.` });
      }
    }

    const newTenant = await Tenants.create({
      name: name.trim(),
      email: email?.trim().toLowerCase() || '',
      phone: phone.trim(),
      cnic: cnic?.trim() || '',
      emergencyContactName: emergencyContactName || '',
      emergencyContactPhone: emergencyContactPhone || '',
      assignedPropertyId: assignedPropertyId || null,
      assignedUnitId: assignedUnitId || null,
      moveInDate: moveInDate || new Date().toISOString().split('T')[0],
      securityDeposit: Number(securityDeposit) || 0,
      leaseStartDate: leaseStartDate || new Date().toISOString().split('T')[0],
      leaseEndDate: leaseEndDate || '',
      status: 'Active',
      organizationId: orgId,
      createdAt: new Date().toISOString(),
    });

    // If unit is assigned, update unit to Occupied
    if (assignedUnitId) {
      await Units.findByIdAndUpdate(assignedUnitId, {
        status: 'Occupied',
        currentTenantId: newTenant._id,
      });

      // Create lease record
      await Leases.create({
        organizationId: orgId,
        propertyId: assignedPropertyId,
        unitId: assignedUnitId,
        tenantId: newTenant._id,
        monthlyRent: Number(monthlyRent) || 0,
        securityDeposit: Number(securityDeposit) || 0,
        startDate: leaseStartDate || new Date().toISOString().split('T')[0],
        endDate: leaseEndDate || '',
        status: 'Active',
        createdAt: new Date().toISOString(),
      });
    }

    // Activity log
    await ActivityLogs.create({
      organizationId: orgId,
      userId: req.user._id,
      userName: req.user.name,
      action: 'Tenant Registered',
      targetType: 'Tenant',
      targetId: newTenant._id,
      description: `Registered new tenant: ${newTenant.name}`,
      timestamp: new Date().toISOString(),
    });

    res.status(201).json({ message: 'Tenant registered successfully.', tenant: newTenant });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/tenants/:id - Update tenant
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const Tenants = getModel('tenants');
    const updated = await Tenants.findByIdAndUpdate(req.params.id, req.body);
    if (!updated) return res.status(404).json({ message: 'Tenant not found.' });

    res.json({ message: 'Tenant updated successfully.', tenant: updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/tenants/:id/vacate - Move out tenant, free unit
router.post('/:id/vacate', authenticateToken, async (req, res) => {
  try {
    const Tenants = getModel('tenants');
    const Units = getModel('units');
    const Leases = getModel('leases');

    const tenant = await Tenants.findById(req.params.id);
    if (!tenant) return res.status(404).json({ message: 'Tenant not found.' });

    if (tenant.assignedUnitId) {
      await Units.findByIdAndUpdate(tenant.assignedUnitId, {
        status: 'Vacant',
        currentTenantId: null,
      });
    }

    // Terminate active leases
    const activeLeases = await Leases.find({ tenantId: tenant._id, status: 'Active' });
    for (const l of activeLeases) {
      await Leases.findByIdAndUpdate(l._id, { status: 'Terminated' });
    }

    const updated = await Tenants.findByIdAndUpdate(tenant._id, {
      status: 'Inactive',
      assignedUnitId: null,
    });

    res.json({ message: 'Tenant moved out and unit marked as Vacant.', tenant: updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
