import express from 'express';
import { getModel } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// GET /api/properties - List organization properties
router.get('/', authenticateToken, async (req, res) => {
  try {
    const Properties = getModel('properties');
    const Units = getModel('units');

    const orgId = req.user.organizationId;
    let list = await Properties.find(orgId ? { organizationId: orgId } : {});

    // If property manager with assigned properties
    if (req.currentRole === 'manager') {
      const assigned = list.filter((p) => String(p.assignedManagerId) === String(req.user._id));
      if (assigned.length > 0) list = assigned;
    }

    // Attach real unit counts and occupancy to each property
    const allUnits = await Units.find(orgId ? { organizationId: orgId } : {});
    const enriched = list.map((prop) => {
      const propUnits = allUnits.filter((u) => String(u.propertyId) === String(prop._id));
      const occupied = propUnits.filter((u) => u.status === 'Occupied').length;
      const vacant = propUnits.filter((u) => u.status === 'Vacant').length;
      return {
        ...prop,
        actualUnitsCount: propUnits.length || prop.totalUnits || 0,
        occupiedUnits: occupied,
        vacantUnits: vacant,
      };
    });

    res.json({ properties: enriched });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/properties/:id - Property details with units & manager
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const Properties = getModel('properties');
    const Units = getModel('units');
    const Tenants = getModel('tenants');

    const property = await Properties.findById(req.params.id);
    if (!property) {
      return res.status(404).json({ message: 'Property not found.' });
    }

    const units = await Units.find({ propertyId: req.params.id });
    const tenants = await Tenants.find({ assignedPropertyId: req.params.id });

    // Link tenant details to occupied units
    const enrichedUnits = units.map((unit) => {
      const tenant = tenants.find((t) => String(t.assignedUnitId) === String(unit._id) || String(t._id) === String(unit.currentTenantId));
      return {
        ...unit,
        tenant: tenant ? { name: tenant.name, email: tenant.email, phone: tenant.phone } : null,
      };
    });

    res.json({ property, units: enrichedUnits });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/properties - Create property
router.post('/', authenticateToken, async (req, res) => {
  try {
    const {
      name,
      category = 'Apartment Building',
      propertyType,
      address,
      city = 'Karachi',
      area,
      floors = 1,
      totalUnits = 1,
      description,
      images,
      assignedManagerId,
      ownership,
    } = req.body;

    if (!name || !address) {
      return res.status(400).json({ message: 'Property name and address are required.' });
    }

    const Properties = getModel('properties');
    const ActivityLogs = getModel('activityLogs');

    const orgId = req.user.organizationId;
    const refCode = 'PROP-' + Math.floor(1000 + Math.random() * 9000);

    const newProperty = await Properties.create({
      name: name.trim(),
      referenceId: refCode,
      category,
      propertyType: propertyType || category,
      address: address.trim(),
      city: city.trim(),
      area: area || '',
      floors: Number(floors) || 1,
      totalUnits: Number(totalUnits) || 1,
      description: description || '',
      images: Array.isArray(images) && images.length > 0 ? images : ['https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80'],
      assignedManagerId: assignedManagerId || null,
      ownership: ownership || 'Sole Ownership',
      status: 'Active',
      organizationId: orgId,
      createdBy: req.user._id,
      createdAt: new Date().toISOString(),
    });

    // Log activity
    await ActivityLogs.create({
      organizationId: orgId,
      userId: req.user._id,
      userName: req.user.name,
      action: 'Property Created',
      targetType: 'Property',
      targetId: newProperty._id,
      description: `Created new property: ${newProperty.name} (${refCode})`,
      timestamp: new Date().toISOString(),
    });

    res.status(201).json({ message: 'Property created successfully.', property: newProperty });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/properties/:id - Update property
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const Properties = getModel('properties');
    const updated = await Properties.findByIdAndUpdate(req.params.id, req.body);
    if (!updated) return res.status(404).json({ message: 'Property not found.' });

    res.json({ message: 'Property updated successfully.', property: updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/properties/:id - Delete property
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const Properties = getModel('properties');
    const Units = getModel('units');

    // Remove units associated with property
    await Units.deleteMany({ propertyId: req.params.id });
    const deleted = await Properties.findByIdAndDelete(req.params.id);

    if (!deleted) return res.status(404).json({ message: 'Property not found.' });
    res.json({ message: 'Property and its units deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/properties/:id/units - Add Unit to property
router.post('/:id/units', authenticateToken, async (req, res) => {
  try {
    const { unitNumber, type = '2 Bedroom', floor = 1, bedrooms = 2, bathrooms = 2, areaSqFt = 1100, monthlyRent = 35000, securityDeposit = 70000, status = 'Vacant' } = req.body;

    if (!unitNumber) {
      return res.status(400).json({ message: 'Unit number is required (e.g. A-101).' });
    }

    const Properties = getModel('properties');
    const Units = getModel('units');

    const property = await Properties.findById(req.params.id);
    if (!property) return res.status(404).json({ message: 'Parent property not found.' });

    const newUnit = await Units.create({
      propertyId: property._id,
      organizationId: property.organizationId || req.user.organizationId,
      unitNumber: unitNumber.trim(),
      type,
      floor: Number(floor) || 1,
      bedrooms: Number(bedrooms) || 1,
      bathrooms: Number(bathrooms) || 1,
      areaSqFt: Number(areaSqFt) || 850,
      monthlyRent: Number(monthlyRent) || 0,
      securityDeposit: Number(securityDeposit) || 0,
      status: status || 'Vacant', // Vacant, Occupied, Reserved, Under Maintenance
      createdAt: new Date().toISOString(),
    });

    res.status(201).json({ message: 'Unit added successfully.', unit: newUnit });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/properties/units/:unitId - Update unit
router.put('/units/:unitId', authenticateToken, async (req, res) => {
  try {
    const Units = getModel('units');
    const updated = await Units.findByIdAndUpdate(req.params.unitId, req.body);
    if (!updated) return res.status(404).json({ message: 'Unit not found.' });

    res.json({ message: 'Unit updated successfully.', unit: updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/properties/units/:unitId - Delete unit
router.delete('/units/:unitId', authenticateToken, async (req, res) => {
  try {
    const Units = getModel('units');
    const deleted = await Units.findByIdAndDelete(req.params.unitId);
    if (!deleted) return res.status(404).json({ message: 'Unit not found.' });

    res.json({ message: 'Unit removed successfully.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
