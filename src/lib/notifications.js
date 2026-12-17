import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';

export async function createNotification({
  recipientUid,
  title,
  message,
  type = 'info',
  linkTab = 'overview',
  metadata = {},
}) {
  if (!db || !recipientUid) return null;
  try {
    return await addDoc(collection(db, 'notifications'), {
      recipientUid,
      title,
      message,
      type,
      linkTab,
      metadata,
      read: false,
      createdAt: serverTimestamp(),
    });
  } catch {
    return null;
  }
}
