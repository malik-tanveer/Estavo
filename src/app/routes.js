export const authRoutes = {
  login: '/login',
  signup: '/signup',
  resetPassword: '/reset-password',
  verifyEmail: '/verify-email',
  setup: '/setup',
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
