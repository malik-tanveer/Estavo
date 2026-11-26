// Firebase Configuration - Estavo
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getAnalytics } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: "AIzaSyBs0oKH7XAUJe8kE_Wsw-1UMsRjECZExes",
  authDomain: "estavo-2246.firebaseapp.com",
  projectId: "estavo-2246",
  storageBucket: "estavo-2246.firebasestorage.app",
  messagingSenderId: "326420566425",
  appId: "1:326420566425:web:77a0f72eec7680a5838308",
  measurementId: "G-0BKQGRMZYW"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const analytics = getAnalytics(app);

export default app;
