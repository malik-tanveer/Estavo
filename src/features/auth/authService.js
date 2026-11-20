import {
  createUserWithEmailAndPassword,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { auth } from '../../firebase';

export async function registerAccount({ name, email, password }) {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(credential.user, { displayName: name });
  await sendEmailVerification(credential.user);
  return credential.user;
}

export async function loginAccount({ email, password }) {
  return signInWithEmailAndPassword(auth, email, password);
}

export function requestPasswordReset(email) {
  return sendPasswordResetEmail(auth, email);
}

export async function refreshVerifiedUser() {
  await reload(auth.currentUser);
  return auth.currentUser;
}

export function sendVerificationEmail(user) {
  return sendEmailVerification(user);
}

export function logoutAccount() {
  return signOut(auth);
}
