import express from 'express';
import { getModel } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// GET /api/operations/maintenance - List maintenance tickets
router.get('/maintenance', authenticateToken, async (req, res) => {
  try {
    const Maintenance = getModel('maintenanceRequests');
    const Properties = getModel('properties');
    const Units = getModel('units');
    const Tenants = getModel('tenants');
    const Users = getModel('users');

    const orgId = req.user.organizationId;
    let list = await Maintenance.find(orgId ? { organizationId: orgId } : {});

    // If tenant, filter to only their requests
    if (req.currentRole === 'tenant') {
      const myTenant = await Tenants.findOne({ email: req.user.email });
      if (myTenant) {
        list = list.filter((m) => String(m.tenantId) === String(myTenant._id) || String(m.createdBy) === String(req.user._id));
      }
    }

    // If staff, filter to assigned requests
    if (req.currentRole === 'staff') {
      list = list.filter((m) => String(m.assignedStaffId) === String(req.user._id));
    }

    const properties = await Properties.find(orgId ? { organizationId: orgId } : {});
    const units = await Units.find(orgId ? { organizationId: orgId } : {});
    const tenants = await Tenants.find(orgId ? { organizationId: orgId } : {});
    const users = await Users.find();

    const enriched = list.map((m) => {
      const prop = properties.find((p) => String(p._id) === String(m.propertyId));
      const unit = units.find((u) => String(u._id) === String(m.unitId));
      const tenant = tenants.find((t) => String(t._id) === String(m.tenantId));
      const staff = users.find((u) => String(u._id) === String(m.assignedStaffId));
      return {
        ...m,
        propertyName: prop?.name || 'Property',
        unitNumber: unit?.unitNumber || 'Unit',
        tenantName: tenant?.name || m.requesterName || 'Tenant',
        staffName: staff?.name || 'Unassigned',
      };
    });

    enriched.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json({ maintenance: enriched });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/operations/maintenance - Create request
router.post('/maintenance', authenticateToken, async (req, res) => {
  try {
    const { propertyId, unitId, category, title, description, priority = 'Medium', images = [] } = req.body;

    if (!category || !title || !description) {
      return res.status(400).json({ message: 'Category, title, and issue description are required.' });
    }

    const Maintenance = getModel('maintenanceRequests');
    const ActivityLogs = getModel('activityLogs');
    const Notifications = getModel('notifications');
    const Tenants = getModel('tenants');

    let tenantId = null;
    let propId = propertyId;
    let uId = unitId;

    if (req.currentRole === 'tenant') {
      const t = await Tenants.findOne({ email: req.user.email });
      if (t) {
        tenantId = t._id;
        propId = t.assignedPropertyId || propId;
        uId = t.assignedUnitId || uId;
      }
    }

    const newTicket = await Maintenance.create({
      organizationId: req.user.organizationId,
      propertyId: propId || null,
      unitId: uId || null,
      tenantId,
      category, // Plumbing, Electricity, Water Leakage, AC Repair, Painting, Cleaning, Structural Issues, Other
      title: title.trim(),
      description: description.trim(),
      priority, // Low, Medium, High, Emergency
      status: 'New', // New, Under Review, Assigned, In Progress, On Hold, Completed, Rejected
      assignedStaffId: null,
      estimatedCost: 0,
      actualCost: 0,
      images: Array.isArray(images) ? images : [],
      requesterName: req.user.name,
      requesterEmail: req.user.email,
      createdBy: req.user._id,
      submittedDate: new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString(),
    });

    await ActivityLogs.create({
      organizationId: req.user.organizationId,
      userId: req.user._id,
      userName: req.user.name,
      action: 'Maintenance Requested',
      targetType: 'Maintenance',
      targetId: newTicket._id,
      description: `Reported issue: ${title} (${category})`,
      timestamp: new Date().toISOString(),
    });

    res.status(201).json({ message: 'Maintenance request submitted successfully.', ticket: newTicket });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/operations/maintenance/:id - Update ticket (Status, Assign, Cost)
router.put('/maintenance/:id', authenticateToken, async (req, res) => {
  try {
    const { status, assignedStaffId, estimatedCost, actualCost, completionNotes } = req.body;
    const Maintenance = getModel('maintenanceRequests');
    const ticket = await Maintenance.findById(req.params.id);

    if (!ticket) return res.status(404).json({ message: 'Ticket not found.' });

    const updates = {};
    if (status) updates.status = status;
    if (assignedStaffId !== undefined) updates.assignedStaffId = assignedStaffId;
    if (estimatedCost !== undefined) updates.estimatedCost = Number(estimatedCost);
    if (actualCost !== undefined) updates.actualCost = Number(actualCost);
    if (completionNotes !== undefined) updates.completionNotes = completionNotes;
    if (status === 'Completed' && !ticket.completedDate) {
      updates.completedDate = new Date().toISOString().split('T')[0];
    }

    const updated = await Maintenance.findByIdAndUpdate(ticket._id, updates);
    res.json({ message: 'Maintenance ticket updated.', ticket: updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/operations/staff - List maintenance staff & vendors
router.get('/staff', authenticateToken, async (req, res) => {
  try {
    const Users = getModel('users');
    const allUsers = await Users.find();
    const staff = allUsers
      .filter((u) => u.roles?.includes('staff') || u.purposes?.some((p) => p.toLowerCase().includes('staff') || p.toLowerCase().includes('vendor')))
      .map((u) => ({ _id: u._id, name: u.name, email: u.email, phone: u.phone, avatar: u.avatar }));

    res.json({ staff });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/operations/activity - Organization audit logs
router.get('/activity', authenticateToken, async (req, res) => {
  try {
    const ActivityLogs = getModel('activityLogs');
    const orgId = req.user.organizationId;
    const logs = await ActivityLogs.find(orgId ? { organizationId: orgId } : {});
    logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    res.json({ logs: logs.slice(0, 30) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/operations/notifications - User notifications
router.get('/notifications', authenticateToken, async (req, res) => {
  try {
    const Notifications = getModel('notifications');
    const notifs = await Notifications.find({ userId: req.user._id });
    notifs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json({ notifications: notifs });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/operations/notifications/read-all - Mark notifications read
router.put('/notifications/read-all', authenticateToken, async (req, res) => {
  try {
    const Notifications = getModel('notifications');
    const notifs = await Notifications.find({ userId: req.user._id });
    for (const n of notifs) {
      await Notifications.findByIdAndUpdate(n._id, { read: true });
    }
    res.json({ message: 'All notifications marked as read.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
