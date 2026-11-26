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

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);         // Firebase Auth user
  const [profile, setProfile] = useState(null);   // Firestore user profile
  const [organization, setOrganization] = useState(null);
  const [role, setRole] = useState('owner');
  const [loading, setLoading] = useState(true);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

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
          setRole(prof.currentRole || prof.role || 'owner');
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
    if (!organization?.id) return;
    const unsub = listenToNotifications(organization.id, (notifs) => {
      setUnreadNotifications(notifs.length);
    });
    return () => unsub();
  }, [organization?.id]);

  // ─── LOGIN ─────────────────────────────────────────────────────────────────
  const login = async (email, password) => {
    const firebaseUser = await firebaseSignIn(email, password);
    const prof = await getUserProfile(firebaseUser.uid);
    if (!prof) throw new Error('User profile not found. Please sign up first.');
    setProfile(prof);
    setRole(prof.currentRole || prof.role || 'owner');
    if (prof.organizationId) {
      const org = await getOrganization(prof.organizationId);
      setOrganization(org);
    }
    // Check if there are pending invitations for this email
    const pendingInvites = await getPendingInvitationsByEmail(email);
    return { user: prof, pendingInvites };
  };

  // ─── GOOGLE LOGIN ──────────────────────────────────────────────────────────
  const loginWithGoogle = async () => {
    const firebaseUser = await firebaseSignInWithGoogle();
    let prof = await getUserProfile(firebaseUser.uid);
    if (!prof) {
      // Auto-create profile for new Google users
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
    setRole(prof.currentRole || prof.role || 'owner');
    if (prof.organizationId) {
      const org = await getOrganization(prof.organizationId);
      setOrganization(org);
    }
    return { user: prof };
  };

  // ─── REGISTER ──────────────────────────────────────────────────────────────
  const register = async (formData) => {
    const { email, password, name, phone, companyName, purposes } = formData;

    // 1. Create Firebase Auth user
    const firebaseUser = await firebaseSignUp(email, password, name);

    // 2. Map purposes to primary role
    const primaryRole = mapPurposeToRole(purposes?.[0]);

    // 3. Create user profile in Firestore
    const profileData = {
      name,
      email,
      phone: phone || '',
      companyName: companyName || '',
      purposes: purposes || ['Property Owner / Landlord'],
      role: primaryRole,
      currentRole: primaryRole,
      roles: [...new Set([primaryRole, ...purposes.map(mapPurposeToRole)])],
    };
    await createUserProfile(firebaseUser.uid, profileData);

    // 4. Create organization (if owner/manager)
    let orgId = null;
    if (['owner', 'manager', 'agent'].includes(primaryRole)) {
      orgId = await createOrganization(firebaseUser.uid, {
        name: companyName || `${name}'s Portfolio`,
        ownerName: name,
      });
      await updateUserProfile(firebaseUser.uid, { organizationId: orgId });
    }

    // 5. Check if invited to an existing org
    const pendingInvites = await getPendingInvitationsByEmail(email);
    if (pendingInvites.length > 0) {
      const invite = pendingInvites[0];
      await acceptInvitation(invite.id, firebaseUser.uid, email);
      orgId = invite.orgId;
    }

    const prof = await getUserProfile(firebaseUser.uid);
    setProfile(prof);
    setRole(prof.currentRole || primaryRole);

    if (orgId) {
      const org = await getOrganization(orgId);
      setOrganization(org);
    }

    return { user: prof };
  };

  // ─── SWITCH ROLE ───────────────────────────────────────────────────────────
  const switchRole = async (targetRole) => {
    if (!user) throw new Error('Not authenticated');
    await updateUserProfile(user.uid, { currentRole: targetRole });
    setRole(targetRole);
    setProfile(prev => ({ ...prev, currentRole: targetRole }));
    return { role: targetRole };
  };

  // ─── UPDATE PROFILE ────────────────────────────────────────────────────────
  const updateProfile = async (data) => {
    if (!user) throw new Error('Not authenticated');
    await updateUserProfile(user.uid, data);
    setProfile(prev => ({ ...prev, ...data }));
  };

  // ─── FORGOT PASSWORD ───────────────────────────────────────────────────────
  const forgotPassword = async (email) => {
    await firebaseSendPasswordReset(email);
  };

  // ─── LOGOUT ────────────────────────────────────────────────────────────────
  const logout = async () => {
    await firebaseSignOut();
    setUser(null);
    setProfile(null);
    setOrganization(null);
    window.location.href = '/';
  };

  // ─── REFRESH ───────────────────────────────────────────────────────────────
  const refreshUser = async () => {
    if (!user) return;
    try {
      const prof = await getUserProfile(user.uid);
      if (prof) {
        setProfile(prof);
        setRole(prof.currentRole || prof.role || 'owner');
      }
      if (prof?.organizationId) {
        const org = await getOrganization(prof.organizationId);
        setOrganization(org);
      }
    } catch (e) {
      console.warn('refreshUser error:', e.message);
    }
  };

  // ─── HELPERS ───────────────────────────────────────────────────────────────
  // Build a user object compatible with the existing UI code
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
        login,
        loginWithGoogle,
        register,
        switchRole,
        updateProfile,
        forgotPassword,
        logout,
        refreshUser,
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

// ─── HELPER: purpose string → role slug ───────────────────────────────────────
function mapPurposeToRole(purpose = '') {
  if (purpose.includes('Owner') || purpose.includes('Landlord')) return 'owner';
  if (purpose.includes('Manager')) return 'manager';
  if (purpose.includes('Agent')) return 'agent';
  if (purpose.includes('Tenant') || purpose.includes('Resident')) return 'tenant';
  if (purpose.includes('Buyer')) return 'buyer';
  if (purpose.includes('Seller')) return 'seller';
  if (purpose.includes('Maintenance') || purpose.includes('Vendor') || purpose.includes('Staff')) return 'staff';
  return 'owner';
}
