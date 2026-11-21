import jwt from 'jsonwebtoken';
import { getModel } from '../db.js';

const JWT_SECRET = process.env.JWT_SECRET || 'estavo_super_secret_jwt_key_2026_sofotonic';

export function signToken(user) {
  return jwt.sign(
    {
      userId: user._id || user.id,
      email: user.email,
      name: user.name,
      roles: user.roles || ['owner'],
      currentRole: user.currentRole || user.roles?.[0] || 'owner',
      organizationId: user.organizationId,
    },
    JWT_SECRET,
    { expiresIn: '30d' }
  );
}

export async function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

  if (!token) {
    return res.status(401).json({ message: 'Authentication required. Please log in.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const Users = getModel('users');
    const user = await Users.findById(decoded.userId);

    if (!user) {
      return res.status(401).json({ message: 'User not found or account deactivated.' });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({ message: 'This account has been suspended. Please contact support.' });
    }

    req.user = user;
    req.currentRole = user.currentRole || user.roles?.[0] || 'owner';
    req.organizationId = user.organizationId;
    next();
  } catch (err) {
    return res.status(403).json({ message: 'Invalid or expired authentication token.' });
  }
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required.' });
    }
    const userRole = req.currentRole || req.user.currentRole || req.user.roles?.[0];
    const isSuperAdmin = req.user.roles?.includes('superadmin') || userRole === 'superadmin';

    if (isSuperAdmin || allowedRoles.includes(userRole)) {
      return next();
    }

    return res.status(403).json({
      message: `Access denied. Requires one of [${allowedRoles.join(', ')}] role. Current role is '${userRole}'.`,
    });
  };
}
