'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../../lib/firebase';

const AuthContext = createContext({
  user: null,
  profile: null,
  isAdmin: false,
  loading: true,
  refreshProfile: async () => {},
});

async function loadUserState(current) {
  if (!current || !db) {
    return { profile: null, isAdmin: false };
  }

  let isAdmin = false;
  try {
    const tokenResult = await current.getIdTokenResult();
    if (tokenResult?.claims?.admin === true) {
      isAdmin = true;
    }
  } catch {}

  if (!isAdmin) {
    try {
      const adminSnap = await getDoc(doc(db, 'admins', current.uid));
      if (adminSnap.exists()) {
        isAdmin = true;
      }
    } catch {}
  }

  let profile = null;
  try {
    const userSnap = await getDoc(doc(db, 'users', current.uid));
    if (userSnap.exists()) {
      profile = userSnap.data();
    }
  } catch {}

  return { profile, isAdmin };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  const refreshProfile = useCallback(async (targetUser) => {
    const activeUser = targetUser || auth?.currentUser || null;
    if (!activeUser) {
      setProfile(null);
      setIsAdmin(false);
      return;
    }
    const state = await loadUserState(activeUser);
    setProfile(state.profile);
    setIsAdmin(state.isAdmin);
  }, []);

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return undefined;
    }
    return onAuthStateChanged(auth, async (current) => {
      setUser(current);
      if (current) {
        const state = await loadUserState(current);
        setProfile(state.profile);
        setIsAdmin(state.isAdmin);
      } else {
        setProfile(null);
        setIsAdmin(false);
      }
      setLoading(false);
    });
  }, []);

  return (
    <AuthContext.Provider value={{ user, profile, isAdmin, loading, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useCurrentUser() {
  return useContext(AuthContext);
}
