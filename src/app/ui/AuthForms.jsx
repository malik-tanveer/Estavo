'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { ArrowRight, CheckCircle2, Eye, EyeOff, KeyRound, LoaderCircle } from 'lucide-react';
import { auth, db } from '../../lib/firebase';
import { logActivity } from '../../lib/activityLog';
import { getPortalRouteForRole } from '../../lib/rbac';
import { useCurrentUser } from './AuthProvider';

function explainAuthError(error) {
  const known = {
    'auth/email-already-in-use': 'This email already has an account. Please log in.',
    'auth/invalid-credential': 'Email or password is incorrect.',
    'auth/user-not-found': 'No account found with this email.',
    'auth/wrong-password': 'Incorrect password. Please try again.',
    'auth/invalid-email': 'Enter a valid email address.',
    'auth/weak-password': 'Choose a password with at least 6 characters.',
    'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.',
    'auth/unauthorized-domain': 'Add this site domain to Firebase Authentication authorized domains.',
    'auth/operation-not-allowed': 'Enable Email/Password provider in Firebase Authentication.',
    'auth/network-request-failed': 'Network connection failed. Check your internet and try again.',
    'permission-denied':
      'Firestore permission denied. Please deploy firestore.rules to your Firebase project.',
  };
  return known[error?.code] || error?.message || 'Something went wrong. Please try again.';
}

async function ensureUserProfile(firebaseUser, name = '', isNewRegistration = false) {
  if (!db) {
    throw new Error('Firebase Firestore is not configured. Check your .env file.');
  }

  const userRef = doc(db, 'users', firebaseUser.uid);
  const snap = await getDoc(userRef);

  if (!snap.exists()) {
    const displayName = name || firebaseUser.displayName || '';
    await setDoc(userRef, {
      uid: firebaseUser.uid,
      name: displayName,
      email: firebaseUser.email || '',
      phone: '',
      photoURL: firebaseUser.photoURL || '',
      role: 'owner',
      accountType: 'owner',
      accountStatus: 'active',
      societyVerified: false,
      societyName: '',
      emailVerified: Boolean(firebaseUser.emailVerified),
      profileComplete: false,
      verificationStatus: firebaseUser.emailVerified ? 'verified' : 'unverified',
      approvalStatus: 'pending',
      notificationPreferences: {
        rentReminders: true,
        agreementExpiry: true,
        maintenanceUpdates: true,
        accountAlerts: true,
      },
      lastLoginAt: serverTimestamp(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await logActivity({
      actorUid: firebaseUser.uid,
      actorName: displayName,
      actorEmail: firebaseUser.email || '',
      actorRole: 'owner',
      action: 'User Registration',
      targetType: 'users',
      targetId: firebaseUser.uid,
      description: `New account registered (${firebaseUser.email || 'no email'})`,
    });
  } else {
    const current = snap.data();
    if (current.accountStatus === 'suspended' || current.approvalStatus === 'suspended') {
      await signOut(auth);
      throw new Error('Your account has been suspended. Please contact an administrator.');
    }

    const nextName = name || current.name || firebaseUser.displayName || '';
    await setDoc(
      userRef,
      {
        name: nextName,
        email: firebaseUser.email || current.email || '',
        emailVerified: Boolean(firebaseUser.emailVerified),
        lastLoginAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    if (!isNewRegistration) {
      await logActivity({
        actorUid: firebaseUser.uid,
        actorName: nextName,
        actorEmail: firebaseUser.email || current.email || '',
        actorRole: current.role || 'owner',
        action: 'User Login',
        targetType: 'users',
        targetId: firebaseUser.uid,
        description: `Signed in to ESTAVO`,
      });
    }
  }

  let isAdmin = false;
  try {
    const token = await firebaseUser.getIdTokenResult();
    if (token?.claims?.admin === true || token?.claims?.super_admin === true) isAdmin = true;
    if (token?.claims?.role === 'admin' || token?.claims?.role === 'super_admin') isAdmin = true;
  } catch {}
  if (!isAdmin) {
    try {
      const adminSnap = await getDoc(doc(db, 'admins', firebaseUser.uid));
      if (adminSnap.exists()) isAdmin = true;
    } catch {}
  }
  if (!isAdmin) {
    try {
      const latestSnap = await getDoc(userRef);
      const latestRole = latestSnap.exists() ? latestSnap.data()?.role : '';
      if (latestRole === 'admin' || latestRole === 'super_admin') {
        isAdmin = true;
      }
    } catch {}
  }

  return { isAdmin };
}

export default function AuthForms({ mode }) {
  const signup = mode === 'signup';
  const forgotOnly = mode === 'forgot-password';
  const router = useRouter();
  const { user, profile, role, isAdmin, loading, refreshProfile } = useCurrentUser();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [resetMode, setResetMode] = useState(forgotOnly);
  const [resetSent, setResetSent] = useState(false);
  const [infoMessage, setInfoMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setResetMode(forgotOnly);
  }, [forgotOnly]);

  useEffect(() => {
    if (loading || !user || busy) return;
    router.replace(getPortalRouteForRole(role, profile));
  }, [user, role, profile, isAdmin, loading, busy, router]);

  const routeAfterAuth = async (firebaseUser, displayName = '', isNewRegistration = false) => {
    const result = await ensureUserProfile(firebaseUser, displayName, isNewRegistration);
    await refreshProfile(firebaseUser);
    router.replace(getPortalRouteForRole(result?.role, result?.profile));
    router.refresh();
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');
    setBusy(true);

    try {
      if (!auth) {
        throw new Error('Firebase Auth is not configured. Check .env and restart the server.');
      }

      if (resetMode) {
        const cleanEmail = email.trim();
        if (!cleanEmail) {
          throw new Error('Please enter your email address.');
        }
        await sendPasswordResetEmail(auth, cleanEmail);
        setResetSent(true);
        setInfoMessage('Password reset email sent! Check your inbox and spam folder.');
      } else if (signup) {
        const trimmedName = name.trim();
        const cleanEmail = email.trim();
        if (trimmedName.length < 2) {
          throw new Error('Please enter your full name.');
        }
        if (password.length < 6) {
          throw new Error('Password must be at least 6 characters.');
        }
        if (password !== confirmPassword) {
          throw new Error('Passwords do not match.');
        }
        if (!acceptTerms) {
          throw new Error('Please accept the Terms & Conditions to create an account.');
        }

        await setPersistence(auth, browserLocalPersistence);
        const result = await createUserWithEmailAndPassword(auth, cleanEmail, password);
        await updateProfile(result.user, { displayName: trimmedName });

        try {
          await sendEmailVerification(result.user);
        } catch {}

        await routeAfterAuth(result.user, trimmedName, true);
      } else {
        const cleanEmail = email.trim();
        await setPersistence(
          auth,
          rememberMe ? browserLocalPersistence : browserSessionPersistence
        );
        const result = await signInWithEmailAndPassword(auth, cleanEmail, password);
        await routeAfterAuth(result.user, '', false);
      }
    } catch (err) {
      setError(explainAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  if (resetMode) {
    return (
      <div className="account-card">
        <form className="account-form" onSubmit={submit}>
          <p className="eyebrow eyebrow--dark">
            <span />
            PASSWORD RECOVERY
          </p>
          <h1>Reset your password</h1>
          <p className="account-form__intro">
            Enter your account email address and we will send you a password reset link.
          </p>

          <label>
            Email address
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </label>

          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}

          {resetSent && (
            <p className="listing-sent">
              <CheckCircle2 size={15} /> {infoMessage || 'Reset link sent! Check your email inbox.'}
            </p>
          )}

          <button disabled={busy} className="account-submit">
            {busy ? <LoaderCircle size={17} className="spin-icon" /> : <KeyRound size={16} />}
            Send Reset Link
          </button>

          <p className="auth-switch">
            Remember your password?{' '}
            {forgotOnly ? (
              <Link href="/login">Back to Login</Link>
            ) : (
              <button
                type="button"
                className="text-link-btn"
                onClick={() => {
                  setResetMode(false);
                  setResetSent(false);
                  setError('');
                }}
              >
                Back to Login
              </button>
            )}
          </p>
        </form>
      </div>
    );
  }

  return (
    <div className="account-card">
      <form className="account-form" onSubmit={submit}>
        <p className="eyebrow eyebrow--dark">
          <span />
          {signup ? 'CREATE YOUR ACCOUNT' : 'WELCOME BACK'}
        </p>
        <h1>{signup ? 'Join ESTAVO' : 'Login to ESTAVO'}</h1>
        <p className="account-form__intro">
          {signup
            ? 'Create your ESTAVO account with your email and password.'
            : 'Sign in to access your ESTAVO property management workspace.'}
        </p>

        {signup && (
          <label>
            Full name
            <input
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ali Raza"
              required
            />
          </label>
        )}

        <label>
          Email address
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />
        </label>

        <label>
          <span className="label-row">
            <span>Password</span>
            {!signup && (
              <Link href="/forgot-password" className="text-link-btn">
                Forgot password?
              </Link>
            )}
          </span>
          <div className="password-field">
            <input
              type={showPassword ? 'text' : 'password'}
              autoComplete={signup ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={signup ? 'At least 6 characters' : 'Your password'}
              minLength={6}
              required
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </label>

        {signup && (
          <label>
            Confirm password
            <div className="password-field">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                minLength={6}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowConfirmPassword((v) => !v)}
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
              >
                {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </label>
        )}

        {!signup ? (
          <label className="auth-checkbox-row">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <span>Remember me on this device</span>
          </label>
        ) : (
          <label className="auth-checkbox-row">
            <input
              type="checkbox"
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
              required
            />
            <span>
              I accept the <Link href="/terms">Terms &amp; Conditions</Link> and{' '}
              <Link href="/privacy">Privacy Policy</Link>
            </span>
          </label>
        )}

        {error && (
          <p className="auth-error" role="alert">
            {error}
          </p>
        )}

        <button disabled={busy} className="account-submit">
          {busy ? <LoaderCircle size={17} className="spin-icon" /> : null}
          {signup ? 'Create account' : 'Login'}
          <ArrowRight size={16} />
        </button>

        <p className="auth-switch">
          {signup ? 'Already have an account?' : 'New to ESTAVO?'}{' '}
          <Link href={signup ? '/login' : '/signup'}>
            {signup ? 'Login' : 'Create an account'}
          </Link>
        </p>
      </form>
    </div>
  );
}
