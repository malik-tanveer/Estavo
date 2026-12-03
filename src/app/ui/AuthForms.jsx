'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { ArrowRight, CheckCircle2, Eye, EyeOff, KeyRound, LoaderCircle } from 'lucide-react';
import { auth, db } from '../../lib/firebase';
import { useCurrentUser } from './AuthProvider';

function explainAuthError(error) {
  const known = {
    'auth/email-already-in-use': 'This email already has an account. Please log in.',
    'auth/invalid-credential': 'Email or password is incorrect.',
    'auth/user-not-found': 'No account found with this email.',
    'auth/wrong-password': 'Incorrect password. Please try again.',
    'auth/invalid-email': 'Enter a valid email address.',
    'auth/weak-password': 'Choose a password with at least 6 characters.',
    'auth/popup-closed-by-user': 'Google sign-in was closed before it finished.',
    'auth/popup-blocked': 'Popup was blocked by your browser. Please allow popups and try again.',
    'auth/unauthorized-domain': 'Add this site domain to Firebase Authentication authorized domains.',
    'auth/operation-not-allowed': 'Enable Email/Password and Google providers in Firebase Authentication.',
    'auth/network-request-failed': 'Network connection failed. Check your internet and try again.',
    'permission-denied':
      'Firestore permission denied. Please deploy firestore.rules to your Firebase project.',
  };
  return known[error?.code] || error?.message || 'Something went wrong. Please try again.';
}

async function ensureUserProfile(firebaseUser, name = '') {
  if (!db) {
    throw new Error('Firebase Firestore is not configured. Check your .env file.');
  }

  const userRef = doc(db, 'users', firebaseUser.uid);
  const snap = await getDoc(userRef);

  if (!snap.exists()) {
    await setDoc(userRef, {
      uid: firebaseUser.uid,
      name: name || firebaseUser.displayName || '',
      email: firebaseUser.email || '',
      phone: '',
      photoURL: firebaseUser.photoURL || '',
      accountType: '',
      profileComplete: false,
      verificationStatus: 'unverified',
      approvalStatus: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } else {
    const current = snap.data();
    const nextName = name || current.name || firebaseUser.displayName || '';
    if (nextName !== current.name || (firebaseUser.email || '') !== current.email) {
      await setDoc(
        userRef,
        {
          name: nextName,
          email: firebaseUser.email || current.email || '',
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    }
  }

  let isAdmin = false;
  try {
    const token = await firebaseUser.getIdTokenResult();
    if (token?.claims?.admin === true) isAdmin = true;
  } catch {}
  if (!isAdmin) {
    try {
      const adminSnap = await getDoc(doc(db, 'admins', firebaseUser.uid));
      if (adminSnap.exists()) isAdmin = true;
    } catch {}
  }

  const latestSnap = await getDoc(userRef);
  const data = latestSnap.exists() ? latestSnap.data() : {};
  return {
    isAdmin,
    profileComplete: Boolean(data.profileComplete),
  };
}

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.96H1.27v3.09A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.28V6.63H1.27A12 12 0 0 0 0 12c0 1.94.46 3.77 1.27 5.37l4.01-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.63l4.01 3.09C6.23 6.87 8.88 4.76 12 4.76Z"
      />
    </svg>
  );
}

export default function AuthForms({ mode }) {
  const signup = mode === 'signup';
  const router = useRouter();
  const { user, profile, isAdmin, loading, refreshProfile } = useCurrentUser();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (loading || !user || busy) return;
    if (isAdmin) {
      router.replace('/dashboard');
    } else if (profile?.profileComplete) {
      router.replace('/app');
    } else {
      router.replace('/app/profile');
    }
  }, [user, profile, isAdmin, loading, busy, router]);

  const routeAfterAuth = async (firebaseUser, displayName = '') => {
    const result = await ensureUserProfile(firebaseUser, displayName);
    await refreshProfile(firebaseUser);
    if (result.isAdmin) {
      router.replace('/dashboard');
    } else if (!result.profileComplete) {
      router.replace('/app/profile');
    } else {
      router.replace('/app');
    }
    router.refresh();
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (!auth) {
        throw new Error('Firebase Auth is not configured. Check .env and restart the server.');
      }
      if (resetMode) {
        await sendPasswordResetEmail(auth, email.trim());
        setResetSent(true);
      } else if (signup) {
        const trimmedName = name.trim();
        const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
        if (trimmedName) {
          await updateProfile(result.user, { displayName: trimmedName });
        }
        await routeAfterAuth(result.user, trimmedName);
      } else {
        const result = await signInWithEmailAndPassword(auth, email.trim(), password);
        await routeAfterAuth(result.user);
      }
    } catch (err) {
      setError(explainAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const google = async () => {
    setError('');
    setBusy(true);
    try {
      if (!auth) {
        throw new Error('Firebase Auth is not configured. Check .env and restart the server.');
      }
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const result = await signInWithPopup(auth, provider);
      await routeAfterAuth(result.user);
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
              <CheckCircle2 size={15} /> Reset link sent! Check your email inbox.
            </p>
          )}

          <button disabled={busy} className="account-submit">
            {busy ? <LoaderCircle size={17} className="spin-icon" /> : <KeyRound size={16} />}
            Send Reset Link
          </button>

          <p className="auth-switch">
            Remember your password?{' '}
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
            ? 'Register with your name, email, and password. Next, complete your profile to unlock listings, buildings, or agent tools.'
            : 'Sign in to access your ESTAVO real estate workspace.'}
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
              <button
                type="button"
                className="text-link-btn"
                onClick={() => {
                  setResetMode(true);
                  setError('');
                }}
              >
                Forgot password?
              </button>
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

        <div className="auth-divider">
          <span />
          or continue with
          <span />
        </div>

        <button type="button" disabled={busy} onClick={google} className="google-button">
          <GoogleMark />
          Continue with Google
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
