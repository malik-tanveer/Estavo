import express from 'express';
import bcrypt from 'bcryptjs';
import { getModel } from '../db.js';
import { signToken, authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Role mapping helper based on onboarding purpose
function mapPurposesToRoles(purposes = []) {
  const roles = new Set();
  purposes.forEach((p) => {
    const purpose = p.toLowerCase();
    if (purpose.includes('owner') || purpose.includes('landlord')) roles.add('owner');
    if (purpose.includes('manager')) roles.add('manager');
    if (purpose.includes('agent')) roles.add('agent');
    if (purpose.includes('tenant') || purpose.includes('resident')) roles.add('tenant');
    if (purpose.includes('buyer')) roles.add('buyer');
    if (purpose.includes('seller')) roles.add('seller');
    if (purpose.includes('staff') || purpose.includes('vendor')) roles.add('staff');
  });
  if (roles.size === 0) roles.add('owner');
  return Array.from(roles);
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, password, purposes = ['Property Owner / Landlord'], companyName } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const Users = getModel('users');
    const Organizations = getModel('organizations');
    const existing = await Users.findOne({ email: email.toLowerCase().trim() });

    if (existing) {
      return res.status(400).json({ message: 'An account with this email address already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const assignedRoles = mapPurposesToRoles(purposes);
    const defaultRole = assignedRoles[0] || 'owner';

    // Create user first
    const newUser = await Users.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone || '',
      password: hashedPassword,
      purposes,
      roles: assignedRoles,
      currentRole: defaultRole,
      avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}&backgroundColor=0b2e33&textColor=ffffff`,
      status: 'active',
      createdAt: new Date().toISOString(),
    });

    // Create default organization workspace for landlords/managers
    let organization = null;
    const orgName = companyName?.trim() || `${name.trim()}'s Portfolio`;
    organization = await Organizations.create({
      name: orgName,
      type: assignedRoles.includes('manager') ? 'Property Management Company' : 'Individual Landlord',
      ownerId: newUser._id,
      contactEmail: email.toLowerCase().trim(),
      phone: phone || '',
      address: 'Karachi, Pakistan',
      city: 'Karachi',
      country: 'Pakistan',
      createdAt: new Date().toISOString(),
    });

    // Update user with organizationId
    const updatedUser = await Users.findByIdAndUpdate(newUser._id, { organizationId: organization._id });
    const token = signToken(updatedUser);

    const safeUser = { ...updatedUser };
    delete safeUser.password;

    res.status(201).json({
      message: 'Account registered successfully.',
      token,
      user: safeUser,
      organization,
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ message: 'Registration failed: ' + err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const Users = getModel('users');
    const Organizations = getModel('organizations');
    const user = await Users.findOne({ email: email.toLowerCase().trim() });

    if (!user) {
      return res.status(401).json({ message: 'Invalid email address or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email address or password.' });
    }

    let organization = null;
    if (user.organizationId) {
      organization = await Organizations.findById(user.organizationId);
    } else {
      organization = await Organizations.findOne({ ownerId: user._id });
    }

    const token = signToken(user);
    const safeUser = { ...user };
    delete safeUser.password;

    res.json({
      message: 'Logged in successfully.',
      token,
      user: safeUser,
      organization,
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Login failed: ' + err.message });
  }
});

// GET /api/auth/me
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const Organizations = getModel('organizations');
    const Notifications = getModel('notifications');

    let organization = null;
    if (req.user.organizationId) {
      organization = await Organizations.findById(req.user.organizationId);
    }

    const unreadNotifications = await Notifications.countDocuments({
      userId: req.user._id,
      read: false,
    });

    const safeUser = { ...req.user };
    delete safeUser.password;

    res.json({
      user: safeUser,
      organization,
      unreadNotifications,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/switch-role
router.post('/switch-role', authenticateToken, async (req, res) => {
  try {
    const { role } = req.body;
    const allowed = ['owner', 'manager', 'agent', 'tenant', 'buyer', 'seller', 'staff', 'superadmin'];
    
    if (!allowed.includes(role)) {
      return res.status(400).json({ message: 'Invalid role requested.' });
    }

    const Users = getModel('users');
    const hasRole = req.user.roles?.includes(role);
    const isSuperAdmin = req.user.roles?.includes('superadmin');
    if (!hasRole && !isSuperAdmin) {
      return res.status(403).json({ message: 'This role is not assigned to your account.' });
    }
    const updatedUser = await Users.findByIdAndUpdate(req.user._id, { currentRole: role });
    const token = signToken(updatedUser);

    const safeUser = { ...updatedUser };
    delete safeUser.password;

    res.json({
      message: `Role switched to ${role}.`,
      token,
      user: safeUser,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/auth/profile
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const { name, phone, avatar } = req.body;
    const Users = getModel('users');
    const updated = await Users.findByIdAndUpdate(req.user._id, {
      ...(name ? { name: name.trim() } : {}),
      ...(phone !== undefined ? { phone: phone.trim() } : {}),
      ...(avatar ? { avatar } : {}),
    });

    const safeUser = { ...updated };
    delete safeUser.password;
    res.json({ message: 'Profile updated successfully.', user: safeUser });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
