import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  firebaseSignIn,
  firebaseSignUp,
  firebaseSignOut,
  firebaseSignInWithGoogle,
  firebaseSendPasswordReset,
  onAuthChange,
} from '../firebase/auth';
import {
  createUserProfile,
  getUserProfile,
  updateUserProfile,
  createOrganization,
  getOrganization,
  getPendingInvitationsByEmail,
  acceptInvitation,
  listenToNotifications,
} from '../firebase/firestore';

const AuthContext = createContext(null);

// Demo user data - shown when in demo mode
const DEMO_USER = {
  uid: 'demo-user-id',
  name: 'Ahmed Khan',
  email: 'demo@estavo.com',
  phone: '+92 300 1234567',
  companyName: 'Khan Properties',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
  role: 'owner',
  currentRole: 'owner',
  roles: ['owner'],
  purposes: ['Property Owner / Landlord'],
};

const DEMO_ORG = {
  id: 'demo-org-id',
  name: "Ahmed Khan's Portfolio",
  ownerName: 'Ahmed Khan',
  city: 'Karachi',
  country: 'Pakistan',
  createdAt: new Date().toISOString(),
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [organization, setOrganization] = useState(null);
  const [role, setRole] = useState('owner');
  const [loading, setLoading] = useState(true);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [isDemo, setIsDemo] = useState(false);

  // Listen to Firebase auth state changes
  useEffect(() => {
    const unsub = onAuthChange(async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        setProfile(null);
        setOrganization(null);
        setRole('owner');
        setLoading(false);
        return;
      }
      setUser(firebaseUser);
      try {
        const prof = await getUserProfile(firebaseUser.uid);
        if (prof) {
          setProfile(prof);
          setRole('owner');
          if (prof.organizationId) {
            const org = await getOrganization(prof.organizationId);
            setOrganization(org);
          }
        }
      } catch (err) {
        console.warn('Profile load error:', err.message);
      } finally {
        setLoading(false);
      }
    });
    return () => unsub();
  }, []);

  // Listen to unread notifications in real-time
  useEffect(() => {
    if (!organization?.id || isDemo) return;
    const unsub = listenToNotifications(organization.id, (notifs) => {
      setUnreadNotifications(notifs.length);
    });
    return () => unsub();
  }, [organization?.id, isDemo]);

  // Enable demo mode
  const enableDemo = () => {
    setIsDemo(true);
    setUser({ uid: DEMO_USER.uid, email: DEMO_USER.email });
    setProfile(DEMO_USER);
    setOrganization(DEMO_ORG);
    setRole('owner');
    setLoading(false);
  };

  // Disable demo mode
  const disableDemo = () => {
    setIsDemo(false);
    setUser(null);
    setProfile(null);
    setOrganization(null);
    setRole('owner');
    setLoading(false);
  };

  // ─── LOGIN ─────────────────────────────────────────────────────────────────
  const login = async (email, password) => {
    const firebaseUser = await firebaseSignIn(email, password);
    const prof = await getUserProfile(firebaseUser.uid);
    if (!prof) throw new Error('User profile not found. Please sign up first.');
    setProfile(prof);
    setRole('owner');
    if (prof.organizationId) {
      const org = await getOrganization(prof.organizationId);
      setOrganization(org);
    }
    const pendingInvites = await getPendingInvitationsByEmail(email);
    return { user: prof, pendingInvites };
  };

  // ─── GOOGLE LOGIN ──────────────────────────────────────────────────────────
  const loginWithGoogle = async () => {
    const firebaseUser = await firebaseSignInWithGoogle();
    let prof = await getUserProfile(firebaseUser.uid);
    if (!prof) {
      const profileData = {
        name: firebaseUser.displayName || '',
        email: firebaseUser.email,
        phone: firebaseUser.phoneNumber || '',
        role: 'owner',
        currentRole: 'owner',
        roles: ['owner'],
        purposes: ['Property Owner / Landlord'],
        avatar: firebaseUser.photoURL || null,
      };
      await createUserProfile(firebaseUser.uid, profileData);
      const orgId = await createOrganization(firebaseUser.uid, {
        name: `${firebaseUser.displayName || 'My'} Portfolio`,
      });
      await updateUserProfile(firebaseUser.uid, { organizationId: orgId });
      prof = await getUserProfile(firebaseUser.uid);
    }
    setProfile(prof);
    setRole('owner');
    if (prof.organizationId) {
      const org = await getOrganization(prof.organizationId);
      setOrganization(org);
    }
    return { user: prof };
  };

  // ─── REGISTER ──────────────────────────────────────────────────────────────
  const register = async (formData) => {
    const { email, password, name, phone, companyName, purposes } = formData;

    const firebaseUser = await firebaseSignUp(email, password, name);

    const profileData = {
      name,
      email,
      phone: phone || '',
      companyName: companyName || '',
      purposes: purposes || ['Property Owner / Landlord'],
      role: 'owner',
      currentRole: 'owner',
      roles: ['owner'],
    };
    await createUserProfile(firebaseUser.uid, profileData);

    let orgId = null;
    orgId = await createOrganization(firebaseUser.uid, {
      name: companyName || `${name}'s Portfolio`,
      ownerName: name,
    });
    await updateUserProfile(firebaseUser.uid, { organizationId: orgId });

    const pendingInvites = await getPendingInvitationsByEmail(email);
    if (pendingInvites.length > 0) {
      const invite = pendingInvites[0];
      await acceptInvitation(invite.id, firebaseUser.uid, email);
      orgId = invite.orgId;
    }

    const prof = await getUserProfile(firebaseUser.uid);
    setProfile(prof);
    setRole('owner');

    if (orgId) {
      const org = await getOrganization(orgId);
      setOrganization(org);
    }

    return { user: prof };
  };

  // ─── UPDATE PROFILE ────────────────────────────────────────────────────────
  const updateProfile = async (data) => {
    if (!user || isDemo) throw new Error('Not authenticated');
    await updateUserProfile(user.uid, data);
    setProfile(prev => ({ ...prev, ...data }));
  };

  // ─── FORGOT PASSWORD ───────────────────────────────────────────────────────
  const forgotPassword = async (email) => {
    await firebaseSendPasswordReset(email);
  };

  // ─── LOGOUT ────────────────────────────────────────────────────────────────
  const logout = async () => {
    if (isDemo) {
      disableDemo();
      window.location.href = '/';
      return;
    }
    await firebaseSignOut();
    setUser(null);
    setProfile(null);
    setOrganization(null);
    window.location.href = '/';
  };

  // ─── REFRESH ───────────────────────────────────────────────────────────────
  const refreshUser = async () => {
    if (!user || isDemo) return;
    try {
      const prof = await getUserProfile(user.uid);
      if (prof) {
        setProfile(prof);
        setRole('owner');
      }
      if (prof?.organizationId) {
        const org = await getOrganization(prof.organizationId);
        setOrganization(org);
      }
    } catch (e) {
      console.warn('refreshUser error:', e.message);
    }
  };

  // Build user object compatible with existing UI code
  const userObj = profile
    ? {
        ...profile,
        uid: user?.uid,
        email: user?.email,
        currentRole: role,
      }
    : null;

  return (
    <AuthContext.Provider
      value={{
        user: userObj,
        firebaseUser: user,
        organization,
        role,
        loading,
        unreadNotifications,
        isDemo,
        login,
        loginWithGoogle,
        register,
        updateProfile,
        forgotPassword,
        logout,
        refreshUser,
        enableDemo,
        disableDemo,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}