export const ROLES = {
  OWNER: 'owner',
  BUYER: 'buyer',
  TENANT: 'tenant',
  PROPERTY_MANAGER: 'property_manager',
  AGENT: 'agent',
  MAINTENANCE_STAFF: 'maintenance_staff',
  SOCIETY_ADMIN: 'society_admin',
  PION: 'pion',
  ADMIN: 'admin',
  SUPER_ADMIN: 'super_admin',
};

export const SELECTABLE_ROLES = [
  {
    value: 'owner',
    label: 'Property Owner / Seller',
    desc: 'List properties for rent or sale, manage buildings, units, and inquiries.',
  },
  {
    value: 'buyer',
    label: 'Buyer',
    desc: 'Browse listed properties, save favorites, and submit purchase inquiries.',
  },
  {
    value: 'tenant',
    label: 'Tenant',
    desc: 'Find rental properties, view lease details, rent records, and submit maintenance.',
  },
  {
    value: 'property_manager',
    label: 'Property Manager',
    desc: 'Manage assigned buildings, units, tenants, rent, maintenance, and reports.',
  },
  {
    value: 'agent',
    label: 'Property Agent',
    desc: 'Submit agent application, manage assigned listings, buyer/rental leads, and clients.',
  },
  {
    value: 'maintenance_staff',
    label: 'Maintenance Staff',
    desc: 'Handle assigned maintenance tasks, update status, and submit completion reports.',
  },
  {
    value: 'society_admin',
    label: 'Society Admin',
    desc: 'Administer your Society members, role approvals, properties, agents, and staff.',
  },
];

export const ROLE_LABELS = {
  owner: 'Property Owner / Seller',
  buyer: 'Buyer',
  tenant: 'Tenant',
  property_manager: 'Property Manager',
  agent: 'Property Agent',
  maintenance_staff: 'Maintenance Staff',
  society_admin: 'Society Admin',
  pion: 'Operations Operator (PION)',
  admin: 'Platform Admin',
  super_admin: 'Platform Super Admin',
};

export function isSuperAdmin(role) {
  return role === ROLES.SUPER_ADMIN || role === ROLES.ADMIN || role === ROLES.PION;
}

export function isSocietyAdmin(role) {
  return role === ROLES.SOCIETY_ADMIN;
}

export function isAdminOrPion(role) {
  return isSuperAdmin(role) || isSocietyAdmin(role);
}

export function getPortalRouteForRole(role, profile) {
  if (isSuperAdmin(role)) return '/admin-dashboard';
  if (role === ROLES.SOCIETY_ADMIN && profile?.approvalStatus === 'approved') {
    return '/society-admin';
  }
  return '/app';
}

export function getWorkspaceTabsForRole(role) {
  switch (role) {
    case ROLES.BUYER:
      return ['overview', 'marketplace', 'notifications'];
    case ROLES.TENANT:
      return ['overview', 'agreements', 'finance', 'maintenance', 'marketplace', 'notifications'];
    case ROLES.MAINTENANCE_STAFF:
      return ['overview', 'maintenance', 'notifications'];
    case ROLES.AGENT:
      return ['overview', 'properties', 'marketplace', 'notifications'];
    case ROLES.PROPERTY_MANAGER:
      return [
        'overview',
        'properties',
        'tenants',
        'agreements',
        'finance',
        'maintenance',
        'reports',
        'notifications',
      ];
    case ROLES.SOCIETY_ADMIN:
    case ROLES.OWNER:
    case ROLES.ADMIN:
    case ROLES.SUPER_ADMIN:
    default:
      return [
        'overview',
        'properties',
        'tenants',
        'agreements',
        'finance',
        'maintenance',
        'reports',
        'notifications',
        'marketplace',
      ];
  }
}
