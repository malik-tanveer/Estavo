export const authRoutes = {
  login: '/login',
  signup: '/signup',
};

export const publicRoutes = {
  home: '/',
  about: '/about',
  contact: '/contact',
  help: '/help',
  privacy: '/privacy',
  terms: '/terms',
};

export const dashboardRoutes = [
  { path: '/app', page: 'overview' },
  { path: '/app/properties', page: 'properties' },
  { path: '/app/tenants', page: 'tenants' },
  { path: '/app/payments', page: 'payments' },
  { path: '/app/maintenance', page: 'maintenance' },
  { path: '/app/documents', page: 'documents' },
  { path: '/app/settings', page: 'settings' },
];
