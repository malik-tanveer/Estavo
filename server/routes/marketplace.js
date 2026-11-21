import express from 'express';
import { getModel } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// GET /api/marketplace/listings - Search & Filters
router.get('/listings', async (req, res) => {
  try {
    const {
      purpose, // For Sale, For Rent, For Lease
      category, // Residential, Commercial, Industrial, Land
      propertyType,
      city,
      minPrice,
      maxPrice,
      bedrooms,
      bathrooms,
      furnishing,
      sort = 'newest',
      search,
      featured,
    } = req.query;

    const Listings = getModel('listings');
    let all = await Listings.find({ status: 'Published' });

    if (purpose) {
      all = all.filter((l) => l.purpose?.toLowerCase() === purpose.toLowerCase());
    }
    if (category) {
      all = all.filter((l) => l.category?.toLowerCase() === category.toLowerCase());
    }
    if (propertyType) {
      all = all.filter((l) => l.propertyType?.toLowerCase() === propertyType.toLowerCase());
    }
    if (city) {
      all = all.filter((l) => l.city?.toLowerCase().includes(city.toLowerCase()));
    }
    if (minPrice) {
      all = all.filter((l) => Number(l.price) >= Number(minPrice));
    }
    if (maxPrice) {
      all = all.filter((l) => Number(l.price) <= Number(maxPrice));
    }
    if (bedrooms) {
      all = all.filter((l) => Number(l.bedrooms) >= Number(bedrooms));
    }
    if (bathrooms) {
      all = all.filter((l) => Number(l.bathrooms) >= Number(bathrooms));
    }
    if (furnishing) {
      all = all.filter((l) => l.furnishing?.toLowerCase() === furnishing.toLowerCase());
    }
    if (featured === 'true') {
      all = all.filter((l) => Boolean(l.featured));
    }
    if (search) {
      const q = search.toLowerCase();
      all = all.filter(
        (l) =>
          l.title?.toLowerCase().includes(q) ||
          l.address?.toLowerCase().includes(q) ||
          l.city?.toLowerCase().includes(q) ||
          l.area?.toLowerCase().includes(q) ||
          l.description?.toLowerCase().includes(q)
      );
    }

    // Sorting
    if (sort === 'price_asc') {
      all.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sort === 'price_desc') {
      all.sort((a, b) => Number(b.price) - Number(a.price));
    } else {
      all.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    res.json({ count: all.length, listings: all });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/marketplace/listings/:id
router.get('/listings/:id', async (req, res) => {
  try {
    const Listings = getModel('listings');
    const Users = getModel('users');
    const listing = await Listings.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({ message: 'Listing not found.' });
    }

    let agent = null;
    if (listing.ownerOrAgentId) {
      const u = await Users.findById(listing.ownerOrAgentId);
      if (u) {
        agent = {
          name: u.name,
          email: u.email,
          phone: u.phone,
          avatar: u.avatar,
          roles: u.roles,
        };
      }
    }

    // Fetch similar listings
    const similar = (await Listings.find({ category: listing.category }))
      .filter((l) => String(l._id) !== String(listing._id))
      .slice(0, 3);

    res.json({ listing, agent, similar });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/marketplace/listings - Create listing
router.post('/listings', authenticateToken, async (req, res) => {
  try {
    const Listings = getModel('listings');
    const data = req.body;

    if (!data.title || !data.price || !data.purpose) {
      return res.status(400).json({ message: 'Title, price, and listing purpose are required.' });
    }

    const newListing = await Listings.create({
      ...data,
      ownerOrAgentId: req.user._id,
      organizationId: req.user.organizationId || null,
      status: 'Published',
      featured: Boolean(data.featured),
      images: Array.isArray(data.images) && data.images.length > 0
        ? data.images
        : ['https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80'],
      createdAt: new Date().toISOString(),
    });

    res.status(201).json({ message: 'Property listing created successfully.', listing: newListing });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/marketplace/inquiries - Submit an inquiry
router.post('/inquiries', async (req, res) => {
  try {
    const { listingId, senderName, senderEmail, senderPhone, message, scheduledViewingDate } = req.body;

    if (!listingId || !senderName || !senderEmail || !message) {
      return res.status(400).json({ message: 'Listing ID, your name, email, and message are required.' });
    }

    const Inquiries = getModel('inquiries');
    const Notifications = getModel('notifications');
    const Listings = getModel('listings');

    const listing = await Listings.findById(listingId);

    const inquiry = await Inquiries.create({
      listingId,
      listingTitle: listing?.title || 'Property Inquiry',
      senderName,
      senderEmail,
      senderPhone: senderPhone || '',
      message,
      scheduledViewingDate: scheduledViewingDate || null,
      status: 'New',
      createdAt: new Date().toISOString(),
    });

    // Notify listing owner if applicable
    if (listing?.ownerOrAgentId) {
      await Notifications.create({
        userId: listing.ownerOrAgentId,
        title: `New Inquiry for ${listing.title}`,
        message: `${senderName} submitted an inquiry: "${message.substring(0, 80)}..."`,
        type: 'Inquiry',
        read: false,
        createdAt: new Date().toISOString(),
      });
    }

    res.status(201).json({ message: 'Inquiry submitted successfully! The agent will reach out to you shortly.', inquiry });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/marketplace/inquiries - View inquiries for agent/seller
router.get('/inquiries', authenticateToken, async (req, res) => {
  try {
    const Inquiries = getModel('inquiries');
    const Listings = getModel('listings');

    const myListings = await Listings.find({ ownerOrAgentId: req.user._id });
    const listingIds = myListings.map((l) => String(l._id));

    let allInquiries = await Inquiries.find();
    if (req.user.roles?.includes('superadmin') || req.user.currentRole === 'superadmin') {
      // Super admin sees all
    } else {
      allInquiries = allInquiries.filter((inq) => listingIds.includes(String(inq.listingId)));
    }

    res.json({ inquiries: allInquiries });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/marketplace/favorites/:listingId - Toggle favorite
router.post('/favorites/:listingId', authenticateToken, async (req, res) => {
  try {
    const Favorites = getModel('favorites');
    const existing = await Favorites.findOne({
      userId: req.user._id,
      listingId: req.params.listingId,
    });

    if (existing) {
      await Favorites.findByIdAndDelete(existing._id);
      return res.json({ message: 'Removed from favorites', favorited: false });
    } else {
      await Favorites.create({
        userId: req.user._id,
        listingId: req.params.listingId,
        createdAt: new Date().toISOString(),
      });
      return res.json({ message: 'Added to favorites', favorited: true });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/marketplace/favorites - Get saved favorites
router.get('/favorites', authenticateToken, async (req, res) => {
  try {
    const Favorites = getModel('favorites');
    const Listings = getModel('listings');

    const favs = await Favorites.find({ userId: req.user._id });
    const listingIds = favs.map((f) => String(f.listingId));

    const allListings = await Listings.find();
    const result = allListings.filter((l) => listingIds.includes(String(l._id)));

    res.json({ favorites: result });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
