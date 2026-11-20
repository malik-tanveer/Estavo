import { collection, doc, getDoc, onSnapshot, serverTimestamp, writeBatch } from 'firebase/firestore';
import { updateProfile } from 'firebase/auth';
import { db } from '../../firebase';

export async function getUserProfile(uid) {
  const snapshot = await getDoc(doc(db, 'users', uid));
  return snapshot.exists() ? snapshot.data() : {};
}

export async function createWorkspace({ user, name, company }) {
  const organizationRef = doc(collection(db, 'organizations'));
  const memberRef = doc(db, 'organizations', organizationRef.id, 'members', user.uid);
  const userRef = doc(db, 'users', user.uid);
  const batch = writeBatch(db);

  batch.set(organizationRef, {
    name: company,
    ownerId: user.uid,
    createdAt: serverTimestamp(),
    plan: 'free',
  });
  batch.set(memberRef, {
    uid: user.uid,
    email: user.email,
    name,
    role: 'owner',
    joinedAt: serverTimestamp(),
  });
  batch.set(userRef, {
    uid: user.uid,
    name,
    email: user.email,
    organizationId: organizationRef.id,
    createdAt: serverTimestamp(),
  });

  await batch.commit();
  await updateProfile(user, { displayName: name });
  return { id: organizationRef.id, name, ownerId: user.uid };
}

export function watchWorkspace(organizationId, onChange, onError) {
  return onSnapshot(doc(db, 'organizations', organizationId), (snapshot) => {
    onChange(snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null);
  }, onError);
}
