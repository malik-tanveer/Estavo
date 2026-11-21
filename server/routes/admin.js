import express from 'express';
import { getModel } from '../db.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// GET /api/admin/stats
router.get('/stats', authenticateToken, requireRole('superadmin'), async (req, res) => {
  try {
    const Users = getModel('users');
    const Organizations = getModel('organizations');
    const Properties = getModel('properties');
    const Listings = getModel('listings');
    const Invoices = getModel('rentInvoices');

    const totalUsers = await Users.countDocuments();
    const totalOrganizations = await Organizations.countDocuments();
    const totalProperties = await Properties.countDocuments();
    const totalListings = await Listings.countDocuments();
    const publishedListings = await Listings.countDocuments({ status: 'Published' });
    const pendingListings = await Listings.countDocuments({ status: 'Pending Review' });

    res.json({
      totalUsers,
      totalOrganizations,
      totalProperties,
      totalListings,
      publishedListings,
      pendingListings,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/users - List all users
router.get('/users', authenticateToken, requireRole('superadmin'), async (req, res) => {
  try {
    const Users = getModel('users');
    const users = (await Users.find()).map((u) => {
      const copy = { ...u };
      delete copy.password;
      return copy;
    });
    res.json({ users });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/admin/users/:id/status - Toggle active/suspended
router.put('/users/:id/status', authenticateToken, requireRole('superadmin'), async (req, res) => {
  try {
    const { status } = req.body;
    const Users = getModel('users');
    const updated = await Users.findByIdAndUpdate(req.params.id, { status });
    res.json({ message: `User status changed to ${status}.`, user: updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/listings - List all marketplace listings for moderation
router.get('/listings', authenticateToken, requireRole('superadmin'), async (req, res) => {
  try {
    const Listings = getModel('listings');
    const all = await Listings.find();
    res.json({ listings: all });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/admin/listings/:id/status - Approve or reject listing
router.put('/listings/:id/status', authenticateToken, requireRole('superadmin'), async (req, res) => {
  try {
    const { status } = req.body;
    const Listings = getModel('listings');
    const updated = await Listings.findByIdAndUpdate(req.params.id, { status });
    res.json({ message: `Listing marked as ${status}.`, listing: updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
