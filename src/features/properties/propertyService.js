import { addDoc, collection, deleteDoc, doc, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebase';

export function watchProperties(organizationId, onChange, onError) {
  const ref = collection(db, 'organizations', organizationId, 'properties');
  return onSnapshot(ref, (snapshot) => {
    const properties = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
    properties.sort((a, b) => a.name.localeCompare(b.name));
    onChange(properties);
  }, onError);
}

export function addProperty(organizationId, userId, property) {
  const ref = collection(db, 'organizations', organizationId, 'properties');
  return addDoc(ref, {
    ...property,
    organizationId,
    createdAt: serverTimestamp(),
    createdBy: userId,
  });
}

export function removeProperty(organizationId, propertyId) {
  return deleteDoc(doc(db, 'organizations', organizationId, 'properties', propertyId));
}
