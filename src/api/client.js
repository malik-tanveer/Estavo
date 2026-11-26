// Estavo Firebase API Client — replaces old Express backend
// All functions now call Firebase/Firestore directly.
// The original api.xxx() call signatures are preserved for backward compatibility.

import * as FS from '../firebase/firestore';
import { auth } from '../firebase/config';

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

import { useAuth } from '../context/AuthContext';

export function useFirebaseApi() {
  const { organization, user } = useAuth();
  const orgId = organization?.id || null;
  const uid = user?.uid || null;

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
