// Estavo Firebase API Client — replaces old Express backend
// All functions now call Firebase/Firestore directly.
// The original api.xxx() call signatures are preserved for backward compatibility.

import * as FS from '../firebase/firestore';
import { auth } from '../firebase/config';
import { useAuth } from '../context/AuthContext';

// Demo mock data
const DEMO_MOCK_DATA = {
  properties: [
    { id: 'prop-1', name: 'Gulshan Heights', address: 'Block 13, Gulshan-e-Iqbal, Karachi', type: 'Residential', units: 24, occupied: 22, image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80' },
    { id: 'prop-2', name: 'Bahria Town Commercial Plaza', address: 'Phase 4, Bahria Town, Karachi', type: 'Commercial', units: 12, occupied: 10, image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80' },
    { id: 'prop-3', name: 'DHA Phase 5 Apartments', address: 'Khayaban-e-Hafiz, DHA Phase 5, Karachi', type: 'Residential', units: 18, occupied: 18, image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80' },
    { id: 'prop-4', name: 'Clifton Business Center', address: 'Clifton Block 2, Karachi', type: 'Commercial', units: 8, occupied: 6, image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80' },
    { id: 'prop-5', name: 'North Nazimabad Residency', address: 'Block L, North Nazimabad, Karachi', type: 'Residential', units: 30, occupied: 28, image: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&q=80' },
  ],
  tenants: [
    { id: 'ten-1', name: 'Muhammad Ali', email: 'ali@example.com', phone: '+92 300 1111111', property: 'Gulshan Heights', unit: 'A-101', rent: 45000, status: 'active', dueDate: '2025-01-05' },
    { id: 'ten-2', name: 'Fatima Khan', email: 'fatima@example.com', phone: '+92 301 2222222', property: 'Gulshan Heights', unit: 'A-102', rent: 48000, status: 'active', dueDate: '2025-01-05' },
    { id: 'ten-3', name: 'Ahmed Hassan', email: 'ahmed@example.com', phone: '+92 302 3333333', property: 'Bahria Town Commercial Plaza', unit: 'Shop-3', rent: 85000, status: 'active', dueDate: '2025-01-05' },
    { id: 'ten-4', name: 'Sara Ahmed', email: 'sara@example.com', phone: '+92 303 4444444', property: 'DHA Phase 5 Apartments', unit: 'B-201', rent: 75000, status: 'active', dueDate: '2025-01-05' },
    { id: 'ten-5', name: 'Usman Malik', email: 'usman@example.com', phone: '+92 304 5555555', property: 'Clifton Business Center', unit: 'Office-1', rent: 120000, status: 'active', dueDate: '2025-01-05' },
    { id: 'ten-6', name: 'Ayesha Noor', email: 'ayesha@example.com', phone: '+92 305 6666666', property: 'North Nazimabad Residency', unit: 'C-305', rent: 38000, status: 'active', dueDate: '2025-01-05' },
    { id: 'ten-7', name: 'Bilal Ahmed', email: 'bilal@example.com', phone: '+92 306 7777777', property: 'Gulshan Heights', unit: 'A-105', rent: 42000, status: 'overdue', dueDate: '2024-12-05' },
    { id: 'ten-8', name: 'Zara Khan', email: 'zara@example.com', phone: '+92 307 8888888', property: 'Bahria Town Commercial Plaza', unit: 'Shop-7', rent: 90000, status: 'active', dueDate: '2025-01-05' },
  ],
  invoices: [
    { id: 'inv-1', tenant: 'Muhammad Ali', property: 'Gulshan Heights', unit: 'A-101', amount: 45000, status: 'paid', dueDate: '2025-01-05', createdAt: '2024-12-01' },
    { id: 'inv-2', tenant: 'Fatima Khan', property: 'Gulshan Heights', unit: 'A-102', amount: 48000, status: 'paid', dueDate: '2025-01-05', createdAt: '2024-12-01' },
    { id: 'inv-3', tenant: 'Ahmed Hassan', property: 'Bahria Town Commercial Plaza', unit: 'Shop-3', amount: 85000, status: 'pending', dueDate: '2025-01-05', createdAt: '2024-12-01' },
    { id: 'inv-4', tenant: 'Sara Ahmed', property: 'DHA Phase 5 Apartments', unit: 'B-201', amount: 75000, status: 'paid', dueDate: '2025-01-05', createdAt: '2024-12-01' },
    { id: 'inv-5', tenant: 'Usman Malik', property: 'Clifton Business Center', unit: 'Office-1', amount: 120000, status: 'pending', dueDate: '2025-01-05', createdAt: '2024-12-01' },
    { id: 'inv-6', tenant: 'Bilal Ahmed', property: 'Gulshan Heights', unit: 'A-105', amount: 42000, status: 'overdue', dueDate: '2024-12-05', createdAt: '2024-11-01' },
  ],
  payments: [
    { id: 'pay-1', tenant: 'Muhammad Ali', property: 'Gulshan Heights', amount: 45000, method: 'Bank Transfer', date: '2024-12-28' },
    { id: 'pay-2', tenant: 'Fatima Khan', property: 'Gulshan Heights', amount: 48000, method: 'Cash', date: '2024-12-29' },
    { id: 'pay-3', tenant: 'Sara Ahmed', property: 'DHA Phase 5 Apartments', amount: 75000, method: 'Bank Transfer', date: '2024-12-30' },
    { id: 'pay-4', tenant: 'Ahmed Hassan', property: 'Bahria Town Commercial Plaza', amount: 85000, method: 'Cheque', date: '2024-12-31' },
    { id: 'pay-5', tenant: 'Zara Khan', property: 'Bahria Town Commercial Plaza', amount: 90000, method: 'Bank Transfer', date: '2025-01-02' },
  ],
  expenses: [
    { id: 'exp-1', category: 'Maintenance', description: 'Plumbing repair - Gulshan Heights', amount: 15000, date: '2024-12-15', property: 'Gulshan Heights' },
    { id: 'exp-2', category: 'Utilities', description: 'Electricity bill - Common areas', amount: 28000, date: '2024-12-20', property: 'Gulshan Heights' },
    { id: 'exp-3', category: 'Repairs', description: 'AC unit replacement - DHA Phase 5', amount: 45000, date: '2024-12-22', property: 'DHA Phase 5 Apartments' },
    { id: 'exp-4', category: 'Cleaning', description: 'Monthly cleaning service', amount: 12000, date: '2024-12-25', property: 'All Properties' },
    { id: 'exp-5', category: 'Security', description: 'Security guard salary', amount: 35000, date: '2024-12-28', property: 'All Properties' },
  ],
  maintenance: [
    { id: 'maint-1', title: 'AC not cooling', property: 'Gulshan Heights', unit: 'A-103', tenant: 'New Tenant', priority: 'high', status: 'open', createdAt: '2024-12-28' },
    { id: 'maint-2', title: 'Water leakage in bathroom', property: 'DHA Phase 5 Apartments', unit: 'B-205', tenant: 'Sara Ahmed', priority: 'urgent', status: 'in_progress', createdAt: '2024-12-29' },
    { id: 'maint-3', title: 'Elevator maintenance', property: 'Bahria Town Commercial Plaza', unit: 'Common', tenant: 'N/A', priority: 'medium', status: 'scheduled', createdAt: '2024-12-30' },
    { id: 'maint-4', title: 'Broken window pane', property: 'North Nazimabad Residency', unit: 'C-310', tenant: 'Ayesha Noor', priority: 'high', status: 'open', createdAt: '2024-12-31' },
    { id: 'maint-5', title: 'Internet connectivity issue', property: 'Clifton Business Center', unit: 'Office-3', tenant: 'New Tenant', priority: 'low', status: 'completed', createdAt: '2024-12-25' },
  ],
  listings: [
    { id: 'list-1', title: 'Modern 2BR Apartment in Gulshan', type: 'rent', purpose: 'Residential', price: 45000, location: 'Gulshan-e-Iqbal, Karachi', status: 'active', image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80' },
    { id: 'list-2', title: 'Commercial Shop in Bahria Town', type: 'rent', purpose: 'Commercial', price: 85000, location: 'Bahria Town, Karachi', status: 'active', image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80' },
    { id: 'list-3', title: 'Luxury 3BR in DHA Phase 5', type: 'sale', purpose: 'Residential', price: 18500000, location: 'DHA Phase 5, Karachi', status: 'active', image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80' },
    { id: 'list-4', title: 'Office Space in Clifton', type: 'rent', purpose: 'Commercial', price: 120000, location: 'Clifton, Karachi', status: 'active', image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80' },
    { id: 'list-5', title: 'Family Apartment in North Nazimabad', type: 'rent', purpose: 'Residential', price: 38000, location: 'North Nazimabad, Karachi', status: 'active', image: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&q=80' },
  ],
  inquiries: [
    { id: 'inq-1', listing: 'Modern 2BR Apartment in Gulshan', name: 'Hassan Raza', email: 'hassan@example.com', phone: '+92 300 9999999', message: 'Interested in viewing this property', status: 'new', createdAt: '2024-12-28' },
    { id: 'inq-2', listing: 'Commercial Shop in Bahria Town', name: 'Maryam Ali', email: 'maryam@example.com', phone: '+92 301 8888888', message: 'Need more details about lease terms', status: 'contacted', createdAt: '2024-12-29' },
    { id: 'inq-3', listing: 'Luxury 3BR in DHA Phase 5', name: 'Omar Farooq', email: 'omar@example.com', phone: '+92 302 7777777', message: 'Can we schedule a visit?', status: 'new', createdAt: '2024-12-30' },
  ],
  notifications: [
    { id: 'notif-1', title: 'Rent Payment Received', message: 'Muhammad Ali paid PKR 45,000 for A-101', read: false, createdAt: '2024-12-28T10:30:00' },
    { id: 'notif-2', title: 'Maintenance Request', message: 'New request: AC not cooling in A-103', read: false, createdAt: '2024-12-28T14:15:00' },
    { id: 'notif-3', title: 'Lease Expiring Soon', message: 'Fatima Khan\'s lease expires in 30 days', read: true, createdAt: '2024-12-27T09:00:00' },
    { id: 'notif-4', title: 'New Inquiry', message: 'Hassan Raza inquired about Modern 2BR Apartment', read: false, createdAt: '2024-12-28T16:45:00' },
  ],
  activityLogs: [
    { id: 'act-1', action: 'property_created', detail: 'Created property: Gulshan Heights', createdAt: '2024-11-15T10:00:00' },
    { id: 'act-2', action: 'tenant_added', detail: 'Added tenant: Muhammad Ali to A-101', createdAt: '2024-11-20T14:30:00' },
    { id: 'act-3', action: 'payment_received', detail: 'Received payment: PKR 45,000 from Muhammad Ali', createdAt: '2024-12-28T10:30:00' },
    { id: 'act-4', action: 'maintenance_created', detail: 'Created maintenance request: AC not cooling', createdAt: '2024-12-28T14:15:00' },
    { id: 'act-5', action: 'listing_created', detail: 'Published listing: Modern 2BR Apartment in Gulshan', createdAt: '2024-12-25T11:00:00' },
  ],
  dashboardStats: {
    totalProperties: 5,
    totalUnits: 92,
    activeTenants: 8,
    occupancyRate: 91,
    openMaintenance: 3,
    totalRevenue: 2340000,
    totalExpenses: 135000,
    netProfit: 2205000,
    pendingCount: 2,
    overdueCount: 1,
    pendingAmount: 205000,
  }
};

// Helper: get current user's orgId from their profile
function getOrgId() {
  // Profile is stored in AuthContext; for direct calls we pass orgId explicitly.
  // Components should use the useFirebaseApi() hook below instead of this raw client.
  return null;
}

class FirebaseApiClient {
  constructor() {
    // No token needed — Firebase handles auth internally
  }

  // Keep these for any legacy code that might call them (they are no-ops now)
  setToken() {}
  getToken() { return null; }

  logout() {
    // Actual logout is in AuthContext — this is a stub for compatibility
  }

  // ─── All methods require orgId to be injected by the caller ───────────────
  // Components should use useFirebaseApi() hook instead (see below)
}

export const api = new FirebaseApiClient();
export default api;

// ─── React hook that provides Firebase API bound to current user's org ────────
// Use this in components instead of the old `api` import.
//
// import { useFirebaseApi } from '../api/client';
// const fb = useFirebaseApi();
// const properties = await fb.getProperties();

export function useFirebaseApi() {
  const { organization, user, isDemo } = useAuth();
  const orgId = organization?.id || null;
  const uid = user?.uid || null;

  // Demo mode - return mock data
  if (isDemo) {
    return {
      // ── Properties ──────────────────────────────────────────────────────────
      getProperties: () => Promise.resolve(DEMO_MOCK_DATA.properties),
      getProperty: (id) => Promise.resolve(DEMO_MOCK_DATA.properties.find(p => p.id === id) || null),
      createProperty: () => Promise.resolve('demo-property-id'),
      updateProperty: () => Promise.resolve(),
      deleteProperty: () => Promise.resolve(),
      addUnit: () => Promise.resolve({ id: `unit_${Date.now()}` }),
      updateUnit: () => Promise.resolve(),
      deleteUnit: () => Promise.resolve(),

      // ── Tenants ─────────────────────────────────────────────────────────────
      getTenants: () => Promise.resolve(DEMO_MOCK_DATA.tenants),
      getTenant: (id) => Promise.resolve(DEMO_MOCK_DATA.tenants.find(t => t.id === id) || null),
      createTenant: () => Promise.resolve('demo-tenant-id'),
      updateTenant: () => Promise.resolve(),
      vacateTenant: () => Promise.resolve(),

      // ── Finance ──────────────────────────────────────────────────────────────
      getFinanceSummary: () => Promise.resolve(DEMO_MOCK_DATA.dashboardStats),
      getInvoices: () => Promise.resolve(DEMO_MOCK_DATA.invoices),
      createInvoice: () => Promise.resolve('demo-invoice-id'),
      updateInvoice: () => Promise.resolve(),
      getPayments: () => Promise.resolve(DEMO_MOCK_DATA.payments),
      recordPayment: () => Promise.resolve('demo-payment-id'),
      getExpenses: () => Promise.resolve(DEMO_MOCK_DATA.expenses),
      createExpense: () => Promise.resolve('demo-expense-id'),
      deleteExpense: () => Promise.resolve(),

      // ── Maintenance ──────────────────────────────────────────────────────────
      getMaintenance: () => Promise.resolve(DEMO_MOCK_DATA.maintenance),
      createMaintenance: () => Promise.resolve('demo-maintenance-id'),
      updateMaintenance: () => Promise.resolve(),

      // ── Marketplace ──────────────────────────────────────────────────────────
      getListings: () => Promise.resolve(DEMO_MOCK_DATA.listings),
      getListing: (id) => Promise.resolve(DEMO_MOCK_DATA.listings.find(l => l.id === id) || null),
      createListing: () => Promise.resolve('demo-listing-id'),
      updateListing: () => Promise.resolve(),
      getOrgListings: () => Promise.resolve(DEMO_MOCK_DATA.listings),
      submitInquiry: () => Promise.resolve('demo-inquiry-id'),
      getInquiries: () => Promise.resolve(DEMO_MOCK_DATA.inquiries),
      toggleFavorite: () => Promise.resolve({ favorited: true }),
      getFavorites: () => Promise.resolve([]),

      // ── Notifications ────────────────────────────────────────────────────────
      getNotifications: () => Promise.resolve(DEMO_MOCK_DATA.notifications),
      markAllNotificationsRead: () => Promise.resolve(),

      // ── Activity ─────────────────────────────────────────────────────────────
      getActivityLogs: () => Promise.resolve(DEMO_MOCK_DATA.activityLogs),
      logActivity: () => Promise.resolve(),

      // ── Dashboard ────────────────────────────────────────────────────────────
      getDashboardStats: () => Promise.resolve(DEMO_MOCK_DATA.dashboardStats),

      // ── Invitations (Owner sends invite to Manager/Staff) ────────────────────
      inviteMember: () => Promise.resolve('demo-invite-id'),
      getInvitations: () => Promise.resolve([]),
      deleteInvitation: () => Promise.resolve(),
      removeOrgMember: () => Promise.resolve(),

      // ── Raw org/profile ──────────────────────────────────────────────────────
      orgId: 'demo-org-id',
      uid: 'demo-user-id',
    };
  }

  // Real Firebase mode
  return {
    // ── Properties ──────────────────────────────────────────────────────────
    getProperties: () => FS.getProperties(orgId),
    getProperty: (id) => FS.getProperty(id),
    createProperty: (data) => FS.createProperty(orgId, uid, data),
    updateProperty: (id, data) => FS.updateProperty(id, data),
    deleteProperty: (id) => FS.deleteProperty(id),
    addUnit: (propertyId, data) => FS.addUnit(propertyId, data),
    updateUnit: (propertyId, unitId, data) => FS.updateUnit(propertyId, unitId, data),
    deleteUnit: (propertyId, unitId) => FS.deleteUnit(propertyId, unitId),

    // ── Tenants ─────────────────────────────────────────────────────────────
    getTenants: () => FS.getTenants(orgId),
    getTenant: (id) => FS.getTenant(id),
    createTenant: (data) => FS.createTenant(orgId, data),
    updateTenant: (id, data) => FS.updateTenant(id, data),
    vacateTenant: (id) => FS.vacateTenant(id),

    // ── Finance ──────────────────────────────────────────────────────────────
    getFinanceSummary: () => FS.getFinanceSummary(orgId),
    getInvoices: () => FS.getInvoices(orgId),
    createInvoice: (data) => FS.createInvoice(orgId, data),
    updateInvoice: (id, data) => FS.updateInvoice(id, data),
    getPayments: () => FS.getPayments(orgId),
    recordPayment: (data) => FS.recordPayment(orgId, data),
    getExpenses: () => FS.getExpenses(orgId),
    createExpense: (data) => FS.createExpense(orgId, data),
    deleteExpense: (id) => FS.deleteExpense(id),

    // ── Maintenance ──────────────────────────────────────────────────────────
    getMaintenance: () => FS.getMaintenance(orgId),
    createMaintenance: (data) => FS.createMaintenance(orgId, data),
    updateMaintenance: (id, data) => FS.updateMaintenance(id, data),

    // ── Marketplace ──────────────────────────────────────────────────────────
    getListings: (filters) => FS.getListings(filters),
    getListing: (id) => FS.getListing(id),
    createListing: (data) => FS.createListing(orgId, uid, data),
    updateListing: (id, data) => FS.updateListing(id, data),
    getOrgListings: () => FS.getOrgListings(orgId),
    submitInquiry: (data) => FS.submitInquiry({ ...data, orgId }),
    getInquiries: () => FS.getInquiries(orgId),
    toggleFavorite: (listingId) => FS.toggleFavorite(uid, listingId),
    getFavorites: () => FS.getFavorites(uid),

    // ── Notifications ────────────────────────────────────────────────────────
    getNotifications: () => FS.getNotifications(orgId, uid),
    markAllNotificationsRead: () => FS.markAllNotificationsRead(orgId),

    // ── Activity ─────────────────────────────────────────────────────────────
    getActivityLogs: () => FS.getActivityLogs(orgId),
    logActivity: (action, detail) => FS.logActivity(orgId, uid, action, detail),

    // ── Dashboard ────────────────────────────────────────────────────────────
    getDashboardStats: () => FS.getDashboardStats(orgId),

    // ── Invitations (Owner sends invite to Manager/Staff) ────────────────────
    inviteMember: (email, role) => FS.createInvitation(orgId, uid, { email, role }),
    getInvitations: () => FS.getOrgInvitations(orgId),
    deleteInvitation: (inviteId) => FS.deleteInvitation(inviteId),
    removeOrgMember: (memberUid) => FS.removeOrgMember(orgId, memberUid),

    // ── Raw org/profile ──────────────────────────────────────────────────────
    orgId,
    uid,
  };
}
