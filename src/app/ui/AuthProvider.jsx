'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../../lib/firebase';

const AuthContext = createContext({
  user: null,
  profile: null,
  role: 'owner',
  isAdmin: false,
  isPion: false,
  loading: true,
  refreshProfile: async () => {},
});

const VALID_ROLES = [
  'owner',
  'buyer',
  'tenant',
  'property_manager',
  'agent',
  'maintenance_staff',
  'society_admin',
  'pion',
  'admin',
  'super_admin',
];

function normalizeRole(rawRole, accountType, isAdmin) {
  if (rawRole === 'super_admin') return 'super_admin';
  if (isAdmin && rawRole !== 'pion') return 'admin';
  if (VALID_ROLES.includes(rawRole)) return rawRole;
  if (accountType === 'manager') return 'property_manager';
  if (accountType === 'maintenance') return 'maintenance_staff';
  if (accountType === 'tenant') return 'tenant';
  if (accountType === 'buyer') return 'buyer';
  if (accountType === 'agent') return 'agent';
  return 'owner';
}

async function loadUserState(current) {
  if (!current || !db) {
    return { profile: null, role: 'owner', isAdmin: false, isPion: false };
  }

  let isAdmin = false;
  let isPion = false;
  let claimRole = '';
  try {
    const tokenResult = await current.getIdTokenResult();
    if (tokenResult?.claims?.admin === true || tokenResult?.claims?.super_admin === true) {
      isAdmin = true;
    }
    if (typeof tokenResult?.claims?.role === 'string') {
      claimRole = tokenResult.claims.role;
      if (claimRole === 'admin' || claimRole === 'super_admin') isAdmin = true;
      if (claimRole === 'pion') isPion = true;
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
      profile = { id: userSnap.id, ...userSnap.data() };
      if (profile.role === 'admin' || profile.role === 'super_admin') {
        isAdmin = true;
      } else if (profile.role === 'pion') {
        isPion = true;
      }
    }
  } catch {}

  const role = normalizeRole(claimRole || profile?.role, profile?.accountType, isAdmin);
  return { profile, role, isAdmin: isAdmin || isPion, isPion };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [role, setRole] = useState('owner');
  const [isAdmin, setIsAdmin] = useState(false);
  const [isPion, setIsPion] = useState(false);
  const [loading, setLoading] = useState(true);

  const refreshProfile = useCallback(async (targetUser) => {
    const activeUser = targetUser || auth?.currentUser || null;
    if (!activeUser) {
      setProfile(null);
      setRole('owner');
      setIsAdmin(false);
      setIsPion(false);
      return;
    }
    const state = await loadUserState(activeUser);
    setProfile(state.profile);
    setRole(state.role);
    setIsAdmin(state.isAdmin);
    setIsPion(state.isPion);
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
        setRole(state.role);
        setIsAdmin(state.isAdmin);
        setIsPion(state.isPion);
      } else {
        setProfile(null);
        setRole('owner');
        setIsAdmin(false);
        setIsPion(false);
      }
      setLoading(false);
    });
  }, []);

  return (
    <AuthContext.Provider value={{ user, profile, role, isAdmin, isPion, loading, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useCurrentUser() {
  return useContext(AuthContext);
}
