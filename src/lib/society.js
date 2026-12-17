import {
  addDoc,
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { db } from './firebase';

/**
 * Validates a Society Code against the `societies` collection.
 * Returns the matching active society or null if invalid/inactive.
 */
export async function validateSocietyCode(rawCode) {
  if (!db) throw new Error('Firestore is not configured.');
  const normalized = (rawCode || '').trim().toUpperCase();
  if (!normalized) return null;

  const snap = await getDocs(
    query(collection(db, 'societies'), where('code', '==', normalized))
  );

  if (!snap.empty) {
    const docSnap = snap.docs[0];
    const data = docSnap.data();
    if (data.status && data.status !== 'active') {
      throw new Error('This Society code is currently inactive or expired.');
    }
    return { id: docSnap.id, ...data };
  }

  return null;
}

/**
 * Creates a pending Society membership request and updates the user's requested society.
 */
export async function requestSocietyMembership({ user, profile, society, requestedRole }) {
  if (!db || !user || !society) throw new Error('Missing society or user.');

  const membershipRef = doc(db, 'society_memberships', `${society.id}_${user.uid}`);
  await setDoc(
    membershipRef,
    {
      societyId: society.id,
      societyName: society.name,
      societyCode: society.code,
      userUid: user.uid,
      userName: profile?.name || user.displayName || '',
      userEmail: user.email || '',
      requestedRole: requestedRole || profile?.role || 'owner',
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );

  await setDoc(
    doc(db, 'users', user.uid),
    {
      societyId: society.id,
      societyName: society.name,
      societyCode: society.code,
      societyVerified: true,
      approvalStatus: profile?.approvalStatus === 'approved' ? 'approved' : 'pending',
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );

  if (society.adminUid) {
    await addDoc(collection(db, 'notifications'), {
      recipientUid: society.adminUid,
      title: 'New Society Membership Request',
      message: `${profile?.name || user.email} requested to join ${society.name} (${society.code}).`,
      type: 'membership',
      linkTab: 'members',
      read: false,
      createdAt: serverTimestamp(),
    }).catch(() => {});
  }

  return society;
}
