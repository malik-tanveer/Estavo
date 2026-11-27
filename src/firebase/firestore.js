// Firestore Data Service - All CRUD operations replacing the old Express backend
import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  onSnapshot,
  increment,
  writeBatch,
  arrayUnion,
  arrayRemove,
} from 'firebase/firestore';
import { db } from './config';

// ─── USERS / PROFILE ──────────────────────────────────────────────────────────

export async function createUserProfile(uid, data) {
  await setDoc(doc(db, 'users', uid), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function getUserProfile(uid) {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

// Public agent directory and owner dashboard management.
export async function getAgents() {
  const snap = await getDocs(query(collection(db, 'agents'), orderBy('name')));
  return snap.docs.map((item) => ({ id: item.id, ...item.data() }));
}

export async function createAgent(data) {
  const ref = await addDoc(collection(db, 'agents'), { ...data, role: 'Owner', createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  return ref.id;
}

export async function updateAgent(id, data) {
  await updateDoc(doc(db, 'agents', id), { ...data, role: 'Owner', updatedAt: serverTimestamp() });
}

export async function deleteAgent(id) {
  await deleteDoc(doc(db, 'agents', id));
}

export async function updateUserProfile(uid, data) {
  await updateDoc(doc(db, 'users', uid), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

// ─── ORGANIZATIONS ────────────────────────────────────────────────────────────

export async function createOrganization(ownerUid, data) {
  const orgRef = await addDoc(collection(db, 'organizations'), {
    ...data,
    ownerUid,
    members: [{ uid: ownerUid, role: 'owner', joinedAt: new Date().toISOString() }],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  // Link org to user
  await updateDoc(doc(db, 'users', ownerUid), {
    organizationId: orgRef.id,
    updatedAt: serverTimestamp(),
  });
  return orgRef.id;
}

export async function getOrganization(orgId) {
  const snap = await getDoc(doc(db, 'organizations', orgId));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function updateOrganization(orgId, data) {
  await updateDoc(doc(db, 'organizations', orgId), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

// ─── INVITATIONS (Owner invites Manager / Staff) ──────────────────────────────

export async function createInvitation(orgId, ownerUid, inviteData) {
  const ref = await addDoc(collection(db, 'invitations'), {
    orgId,
    invitedBy: ownerUid,
    email: inviteData.email,
    role: inviteData.role,  // 'manager' | 'staff' | 'agent'
    status: 'pending',      // 'pending' | 'accepted' | 'declined'
    createdAt: serverTimestamp(),
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days
  });
  return ref.id;
}

export async function getOrgInvitations(orgId) {
  const q = query(collection(db, 'invitations'), where('orgId', '==', orgId));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function getPendingInvitationsByEmail(email) {
  const q = query(
    collection(db, 'invitations'),
    where('email', '==', email),
    where('status', '==', 'pending')
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function acceptInvitation(inviteId, uid, email) {
  const invRef = doc(db, 'invitations', inviteId);
  const invSnap = await getDoc(invRef);
  if (!invSnap.exists()) throw new Error('Invitation not found');
  const invite = invSnap.data();

  // Add member to org
  await updateDoc(doc(db, 'organizations', invite.orgId), {
    members: arrayUnion({ uid, role: invite.role, joinedAt: new Date().toISOString() }),
    updatedAt: serverTimestamp(),
  });

  // Update user's orgId
  await updateDoc(doc(db, 'users', uid), {
    organizationId: invite.orgId,
    role: invite.role,
    updatedAt: serverTimestamp(),
  });

  // Mark invitation accepted
  await updateDoc(invRef, { status: 'accepted', acceptedAt: serverTimestamp() });

  return invite.orgId;
}

export async function declineInvitation(inviteId) {
  await updateDoc(doc(db, 'invitations', inviteId), { status: 'declined' });
}

export async function deleteInvitation(inviteId) {
  await deleteDoc(doc(db, 'invitations', inviteId));
}

export async function removeOrgMember(orgId, memberUid) {
  const orgSnap = await getDoc(doc(db, 'organizations', orgId));
  if (!orgSnap.exists()) throw new Error('Organization not found');
  const org = orgSnap.data();
  const updatedMembers = org.members.filter(m => m.uid !== memberUid);
  await updateDoc(doc(db, 'organizations', orgId), {
    members: updatedMembers,
    updatedAt: serverTimestamp(),
  });
  // Remove orgId from that user
  await updateDoc(doc(db, 'users', memberUid), {
    organizationId: null,
    role: null,
    updatedAt: serverTimestamp(),
  });
}

// ─── PROPERTIES ───────────────────────────────────────────────────────────────

export async function getProperties(orgId) {
  const q = query(collection(db, 'properties'), where('orgId', '==', orgId), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function getProperty(id) {
  const snap = await getDoc(doc(db, 'properties', id));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function createProperty(orgId, ownerUid, data) {
  const ref = await addDoc(collection(db, 'properties'), {
    ...data,
    orgId,
    ownerUid,
    units: data.units || [],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateProperty(id, data) {
  await updateDoc(doc(db, 'properties', id), { ...data, updatedAt: serverTimestamp() });
}

export async function deleteProperty(id) {
  await deleteDoc(doc(db, 'properties', id));
}

// Units (sub-collection or embedded array — using array for simplicity)
export async function addUnit(propertyId, unitData) {
  const unit = { ...unitData, id: `unit_${Date.now()}`, createdAt: new Date().toISOString() };
  await updateDoc(doc(db, 'properties', propertyId), {
    units: arrayUnion(unit),
    updatedAt: serverTimestamp(),
  });
  return unit;
}

export async function updateUnit(propertyId, unitId, data) {
  const snap = await getDoc(doc(db, 'properties', propertyId));
  if (!snap.exists()) throw new Error('Property not found');
  const units = (snap.data().units || []).map(u => u.id === unitId ? { ...u, ...data } : u);
  await updateDoc(doc(db, 'properties', propertyId), { units, updatedAt: serverTimestamp() });
}

export async function deleteUnit(propertyId, unitId) {
  const snap = await getDoc(doc(db, 'properties', propertyId));
  if (!snap.exists()) throw new Error('Property not found');
  const units = (snap.data().units || []).filter(u => u.id !== unitId);
  await updateDoc(doc(db, 'properties', propertyId), { units, updatedAt: serverTimestamp() });
}

// ─── TENANTS ──────────────────────────────────────────────────────────────────

export async function getTenants(orgId) {
  const q = query(collection(db, 'tenants'), where('orgId', '==', orgId), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function getTenant(id) {
  const snap = await getDoc(doc(db, 'tenants', id));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function createTenant(orgId, data) {
  const ref = await addDoc(collection(db, 'tenants'), {
    ...data,
    orgId,
    status: 'active',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateTenant(id, data) {
  await updateDoc(doc(db, 'tenants', id), { ...data, updatedAt: serverTimestamp() });
}

export async function vacateTenant(id) {
  await updateDoc(doc(db, 'tenants', id), {
    status: 'vacated',
    vacatedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

// ─── FINANCE ──────────────────────────────────────────────────────────────────

export async function getInvoices(orgId) {
  const q = query(collection(db, 'invoices'), where('orgId', '==', orgId), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function createInvoice(orgId, data) {
  const ref = await addDoc(collection(db, 'invoices'), {
    ...data,
    orgId,
    status: 'pending',
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateInvoice(id, data) {
  await updateDoc(doc(db, 'invoices', id), { ...data, updatedAt: serverTimestamp() });
}

export async function getPayments(orgId) {
  const q = query(collection(db, 'payments'), where('orgId', '==', orgId), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function recordPayment(orgId, data) {
  const ref = await addDoc(collection(db, 'payments'), {
    ...data,
    orgId,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getExpenses(orgId) {
  const q = query(collection(db, 'expenses'), where('orgId', '==', orgId), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function createExpense(orgId, data) {
  const ref = await addDoc(collection(db, 'expenses'), {
    ...data,
    orgId,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function deleteExpense(id) {
  await deleteDoc(doc(db, 'expenses', id));
}

// Finance summary: aggregate from payments + expenses
export async function getFinanceSummary(orgId) {
  const [payments, expenses, invoices] = await Promise.all([
    getPayments(orgId),
    getExpenses(orgId),
    getInvoices(orgId),
  ]);
  const totalRevenue = payments.reduce((s, p) => s + (p.amount || 0), 0);
  const totalExpenses = expenses.reduce((s, e) => s + (e.amount || 0), 0);
  const pendingInvoices = invoices.filter(i => i.status === 'pending');
  const overdueInvoices = invoices.filter(i => i.status === 'overdue');
  return {
    totalRevenue,
    totalExpenses,
    netProfit: totalRevenue - totalExpenses,
    pendingCount: pendingInvoices.length,
    overdueCount: overdueInvoices.length,
    pendingAmount: pendingInvoices.reduce((s, i) => s + (i.amount || 0), 0),
  };
}

// ─── MAINTENANCE ──────────────────────────────────────────────────────────────

export async function getMaintenance(orgId) {
  const q = query(collection(db, 'maintenance'), where('orgId', '==', orgId), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function createMaintenance(orgId, data) {
  const ref = await addDoc(collection(db, 'maintenance'), {
    ...data,
    orgId,
    status: 'open',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateMaintenance(id, data) {
  await updateDoc(doc(db, 'maintenance', id), { ...data, updatedAt: serverTimestamp() });
}

// ─── MARKETPLACE LISTINGS ─────────────────────────────────────────────────────

export async function getListings(filters = {}) {
  let q = collection(db, 'listings');
  const constraints = [where('status', '==', 'active')];
  if (filters.type) constraints.push(where('type', '==', filters.type));
  if (filters.purpose) constraints.push(where('purpose', '==', filters.purpose));
  q = query(q, ...constraints, orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function getListing(id) {
  const snap = await getDoc(doc(db, 'listings', id));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function createListing(orgId, ownerUid, data) {
  const ref = await addDoc(collection(db, 'listings'), {
    ...data,
    orgId,
    ownerUid,
    status: 'active',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateListing(id, data) {
  await updateDoc(doc(db, 'listings', id), { ...data, updatedAt: serverTimestamp() });
}

export async function getOrgListings(orgId) {
  const q = query(collection(db, 'listings'), where('orgId', '==', orgId), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function toggleFavorite(userId, listingId) {
  const favRef = doc(db, 'favorites', userId);
  const snap = await getDoc(favRef);
  if (snap.exists() && (snap.data().listingIds || []).includes(listingId)) {
    await updateDoc(favRef, { listingIds: arrayRemove(listingId) });
    return { favorited: false };
  } else {
    await setDoc(favRef, { listingIds: arrayUnion(listingId) }, { merge: true });
    return { favorited: true };
  }
}

export async function getFavorites(userId) {
  const snap = await getDoc(doc(db, 'favorites', userId));
  return snap.exists() ? snap.data().listingIds || [] : [];
}

export async function submitInquiry(data) {
  const ref = await addDoc(collection(db, 'inquiries'), {
    ...data,
    status: 'new',
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getInquiries(orgId) {
  const q = query(collection(db, 'inquiries'), where('orgId', '==', orgId), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

// ─── NOTIFICATIONS ────────────────────────────────────────────────────────────

export async function getNotifications(orgId, uid) {
  const q = query(
    collection(db, 'notifications'),
    where('orgId', '==', orgId),
    orderBy('createdAt', 'desc'),
    limit(50)
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function createNotification(orgId, data) {
  await addDoc(collection(db, 'notifications'), {
    ...data,
    orgId,
    read: false,
    createdAt: serverTimestamp(),
  });
}

export async function markAllNotificationsRead(orgId) {
  const q = query(
    collection(db, 'notifications'),
    where('orgId', '==', orgId),
    where('read', '==', false)
  );
  const snap = await getDocs(q);
  const batch = writeBatch(db);
  snap.docs.forEach(d => batch.update(d.ref, { read: true }));
  await batch.commit();
}

// ─── ACTIVITY LOGS ────────────────────────────────────────────────────────────

export async function logActivity(orgId, uid, action, detail = '') {
  await addDoc(collection(db, 'activityLogs'), {
    orgId,
    uid,
    action,
    detail,
    createdAt: serverTimestamp(),
  });
}

export async function getActivityLogs(orgId) {
  const q = query(
    collection(db, 'activityLogs'),
    where('orgId', '==', orgId),
    orderBy('createdAt', 'desc'),
    limit(100)
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

// ─── DASHBOARD STATS ──────────────────────────────────────────────────────────

export async function getDashboardStats(orgId) {
  const [properties, tenants, maintenance, finance] = await Promise.all([
    getProperties(orgId),
    getTenants(orgId),
    getMaintenance(orgId),
    getFinanceSummary(orgId),
  ]);
  const activeTenants = tenants.filter(t => t.status === 'active');
  const totalUnits = properties.reduce((s, p) => s + (p.units?.length || p.unitCount || 0), 0);
  const occupiedUnits = activeTenants.length;
  const openMaintenance = maintenance.filter(m => m.status === 'open').length;
  return {
    totalProperties: properties.length,
    totalUnits,
    activeTenants: activeTenants.length,
    occupancyRate: totalUnits > 0 ? Math.round((occupiedUnits / totalUnits) * 100) : 0,
    openMaintenance,
    ...finance,
  };
}

// ─── REAL-TIME LISTENERS ──────────────────────────────────────────────────────

export function listenToProperties(orgId, callback) {
  const q = query(collection(db, 'properties'), where('orgId', '==', orgId), orderBy('createdAt', 'desc'));
  return onSnapshot(q, snap => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  });
}

export function listenToNotifications(orgId, callback) {
  const q = query(
    collection(db, 'notifications'),
    where('orgId', '==', orgId),
    where('read', '==', false),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(q, snap => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  });
}
