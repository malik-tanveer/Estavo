import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';

/**
 * Records a non-sensitive system activity entry in `activity_logs`.
 * Never pass passwords, tokens, or sensitive identification numbers.
 */
export async function logActivity({
  actorUid = '',
  actorName = '',
  actorEmail = '',
  actorRole = '',
  action,
  targetType = '',
  targetId = '',
  description = '',
  metadata = {},
}) {
  if (!db || !action) return null;
  try {
    const safeMeta = { ...metadata };
    delete safeMeta.password;
    delete safeMeta.token;
    delete safeMeta.cnic;

    return await addDoc(collection(db, 'activity_logs'), {
      actorUid,
      actorName,
      actorEmail,
      actorRole,
      action,
      targetType,
      targetId,
      description,
      metadata: safeMeta,
      createdAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking audit log
    return null;
  }
}
