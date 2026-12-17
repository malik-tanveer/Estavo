'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  sendEmailVerification,
  signOut,
  updatePassword,
  updateProfile,
  verifyBeforeUpdateEmail,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  KeyRound,
  LoaderCircle,
  LogOut,
  MailCheck,
  ShieldCheck,
  Trash2,
  UserRound,
} from 'lucide-react';
import ProtectedPage from '../../ui/ProtectedPage';
import { useCurrentUser } from '../../ui/AuthProvider';
import { auth, db } from '../../../lib/firebase';
import { uploadFileToStorage } from '../../../lib/storage';
import { getWorkspaceTabsForRole, ROLE_LABELS, SELECTABLE_ROLES } from '../../../lib/rbac';
import { logActivity } from '../../../lib/activityLog';
import AppShell from '../../ui/workspace/AppShell';
import { WORKSPACE_NAV_ITEMS } from '../page';

function ProfileForm() {
  const { user, profile, role, isAdmin, refreshProfile } = useCurrentUser();
  const router = useRouter();

  const [form, setForm] = useState({
    name: '',
    phone: '',
    role: 'owner',
    address: '',
    city: '',
    state: '',
    country: 'Pakistan',
    companyName: '',
    photoURL: '',
  });
  const [accountMeta, setAccountMeta] = useState({
    accountStatus: 'active',
    approvalStatus: 'pending',
    profileComplete: false,
    societyVerified: false,
  });
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [photoFile, setPhotoFile] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  // Email change state
  const [newEmail, setNewEmail] = useState('');
  const [emailPassword, setEmailPassword] = useState('');
  const [emailBusy, setEmailBusy] = useState(false);
  const [emailMsg, setEmailMsg] = useState('');
  const [emailErr, setEmailErr] = useState('');

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [pwBusy, setPwBusy] = useState(false);
  const [pwMsg, setPwMsg] = useState('');
  const [pwErr, setPwErr] = useState('');

  useEffect(() => {
    if (!user) return;
    setNewEmail(user.email || '');
    if (!db) {
      setForm((v) => ({
        ...v,
        name: v.name || user.displayName || '',
        photoURL: user.photoURL || '',
      }));
      setLoadingProfile(false);
      return;
    }

    getDoc(doc(db, 'users', user.uid))
      .then((snap) => {
        const data = snap.exists() ? snap.data() : {};
        setForm({
          name: data.name || user.displayName || '',
          phone: data.phone || '',
          role: data.role || 'owner',
          address: data.address || '',
          city: data.city || '',
          state: data.state || '',
          country: data.country || 'Pakistan',
          companyName: data.companyName || '',
          photoURL: data.photoURL || user.photoURL || '',
        });
        setAccountMeta({
          accountStatus: data.accountStatus || 'active',
          approvalStatus: data.approvalStatus || 'pending',
          profileComplete: Boolean(data.profileComplete),
          societyVerified: Boolean(data.societyVerified),
        });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoadingProfile(false));
  }, [user]);

  const canSelectRole = !accountMeta.profileComplete && !isAdmin;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setSuccess('');
    try {
      if (!db) {
        throw new Error('Firebase Firestore is not configured. Check .env.');
      }

      const trimmedName = form.name.trim();
      const trimmedPhone = form.phone.trim();
      const trimmedCity = form.city.trim();
      const trimmedCountry = form.country.trim();

      if (!trimmedName || !trimmedPhone || !trimmedCity || !trimmedCountry) {
        throw new Error('Please fill in Full Name, Phone Number, City, and Country.');
      }

      let photoURL = form.photoURL;
      if (photoFile) {
        photoURL = await uploadFileToStorage(`profile-images/${user.uid}`, photoFile);
      }

      await updateProfile(user, {
        displayName: trimmedName,
        photoURL: photoURL || '',
      });

      const patch = {
        uid: user.uid,
        name: trimmedName,
        email: user.email || '',
        phone: trimmedPhone,
        address: form.address.trim(),
        city: trimmedCity,
        state: form.state.trim(),
        country: trimmedCountry,
        companyName: form.companyName.trim(),
        photoURL: photoURL || '',
        profileComplete: true,
        updatedAt: serverTimestamp(),
      };

      if (canSelectRole) {
        patch.role = form.role;
        patch.accountType = form.role;
      }

      await setDoc(doc(db, 'users', user.uid), patch, { merge: true });

      await logActivity({
        actorUid: user.uid,
        actorName: trimmedName,
        actorEmail: user.email || '',
        actorRole: canSelectRole ? form.role : role,
        action: 'Profile Updated',
        targetType: 'users',
        targetId: user.uid,
        description: `Updated profile (${ROLE_LABELS[canSelectRole ? form.role : role] || role})`,
      });

      setForm((f) => ({ ...f, photoURL: photoURL || '' }));
      setAccountMeta((m) => ({ ...m, profileComplete: true }));
      setPhotoFile(null);
      await refreshProfile(user);
      setSuccess('Profile saved! Your role & profile have been submitted for Admin verification.');
    } catch (err) {
      setError(err.message || 'Could not save your profile. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const handleRemovePhoto = async () => {
    setError('');
    setSuccess('');
    setBusy(true);
    try {
      setPhotoFile(null);
      setForm((f) => ({ ...f, photoURL: '' }));
      if (user) {
        await updateProfile(user, { photoURL: '' });
      }
      if (db && user) {
        await setDoc(
          doc(db, 'users', user.uid),
          { photoURL: '', updatedAt: serverTimestamp() },
          { merge: true }
        );
        await refreshProfile(user);
      }
      setSuccess('Profile picture removed.');
    } catch (err) {
      setError(err.message || 'Could not remove profile picture.');
    } finally {
      setBusy(false);
    }
  };

  const handleResendVerification = async () => {
    setEmailErr('');
    setEmailMsg('');
    try {
      await sendEmailVerification(user);
      setEmailMsg('Verification email sent. Please check your inbox.');
    } catch (err) {
      setEmailErr(err.message || 'Could not send verification email.');
    }
  };

  const handleEmailUpdate = async (e) => {
    e.preventDefault();
    setEmailErr('');
    setEmailMsg('');
    if (!newEmail.trim() || newEmail.trim() === user.email) {
      setEmailErr('Enter a new email address different from your current email.');
      return;
    }
    setEmailBusy(true);
    try {
      if (emailPassword && user.email) {
        const cred = EmailAuthProvider.credential(user.email, emailPassword);
        await reauthenticateWithCredential(user, cred);
      }
      await verifyBeforeUpdateEmail(user, newEmail.trim());
      setEmailPassword('');
      setEmailMsg(
        `Verification link sent to ${newEmail.trim()}. Confirm the link in your inbox to complete the email update.`
      );
    } catch (err) {
      setEmailErr(
        err.code === 'auth/requires-recent-login'
          ? 'Please enter your current password below to verify your identity before changing email.'
          : err.message || 'Could not initiate email update.'
      );
    } finally {
      setEmailBusy(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwErr('');
    setPwMsg('');
    if (newPassword.length < 6) {
      setPwErr('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPwErr('New passwords do not match.');
      return;
    }
    setPwBusy(true);
    try {
      if (!user.email) {
        throw new Error('Password update requires an email/password account.');
      }
      const cred = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, cred);
      await updatePassword(user, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setPwMsg('Password updated successfully.');
    } catch (err) {
      setPwErr(
        err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential'
          ? 'Current password is incorrect.'
          : err.message || 'Could not update password.'
      );
    } finally {
      setPwBusy(false);
    }
  };

  const handleLogout = async () => {
    if (auth) await signOut(auth);
    router.replace('/login');
  };

  if (loadingProfile) {
    return (
      <div className="auth-loading">
        <LoaderCircle className="spin-icon" size={24} />
      </div>
    );
  }

  return (
    <div className="account-card account-card--wide" style={{ display: 'grid', gap: 22 }}>
      <form className="profile-form" onSubmit={submit}>
        <div className="profile-form__top">
          <div>
            <p className="eyebrow eyebrow--dark">
              <span />
              {accountMeta.profileComplete ? 'YOUR PROFILE' : 'STEP 2 · ROLE & PROFILE VERIFICATION'}
            </p>
            <h1>Personal Profile &amp; Role Selection</h1>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link href={isAdmin ? '/admin-dashboard' : '/app'} className="profile-back-link">
              <ArrowLeft size={15} />
              Back to workspace
            </Link>
            <button type="button" onClick={handleLogout} className="logout-button">
              <LogOut size={15} /> Logout
            </button>
          </div>
        </div>

        <div className="profile-photo-row">
          <div className="profile-avatar">
            {photoFile ? (
              <img src={URL.createObjectURL(photoFile)} alt="Preview" />
            ) : form.photoURL ? (
              <img src={form.photoURL} alt={form.name || 'Profile'} />
            ) : (
              <UserRound size={28} />
            )}
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <label className="profile-upload-btn">
              <Camera size={15} />
              <span>{photoFile ? photoFile.name : 'Upload profile photo'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                hidden
              />
            </label>
            {(form.photoURL || photoFile) && (
              <button
                type="button"
                className="profile-back-link"
                onClick={handleRemovePhoto}
                disabled={busy}
              >
                <Trash2 size={14} /> Remove photo
              </button>
            )}
          </div>
        </div>

        <div className="profile-grid">
          <label>
            Full Name *
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Your full name"
            />
          </label>
          <label>
            Who are you? (Select Role) *
            <select
              disabled={!canSelectRole}
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              {SELECTABLE_ROLES.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label} — {r.desc}
                </option>
              ))}
            </select>
          </label>
          <label>
            Phone Number *
            <input
              type="tel"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+92 300 1234567"
            />
          </label>
          <label>
            City *
            <input
              required
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              placeholder="e.g. Karachi"
            />
          </label>
          <label>
            Country *
            <input
              required
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
              placeholder="e.g. Pakistan"
            />
          </label>
          <label>
            State / Province
            <input
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              placeholder="e.g. Sindh"
            />
          </label>
          <label>
            Street Address
            <input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Street / Sector"
            />
          </label>
          <label>
            Company / Agency Name (optional)
            <input
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              placeholder="Optional"
            />
          </label>
        </div>

        <p className="profile-role">
          <ShieldCheck size={16} />
          {canSelectRole
            ? 'Select your role carefully before submitting. Once submitted, Admin approval is required before full portal access is unlocked.'
            : 'Role changes after verification are managed by platform Administrators.'}
        </p>

        {error && (
          <p className="auth-error" role="alert">
            {error}
          </p>
        )}
        {success && (
          <p className="listing-sent">
            <CheckCircle2 size={15} /> {success}
          </p>
        )}

        <button className="account-submit" disabled={busy}>
          {busy ? <LoaderCircle size={17} className="spin-icon" /> : null}
          {accountMeta.profileComplete ? 'Save Profile Changes' : 'Submit Profile for Verification'}
        </button>
      </form>

      {/* Account Status (No Email, Registration Date, or Last Login exposed) */}
      <section className="profile-form">
        <p className="eyebrow eyebrow--dark">
          <span />
          ACCOUNT STATUS
        </p>
        <div className="profile-grid">
          <label>
            Assigned Role
            <input value={ROLE_LABELS[role] || role} disabled />
          </label>
          <label>
            Admin Approval Status
            <input value={(accountMeta.approvalStatus || 'pending').toUpperCase()} disabled />
          </label>
          <label>
            Society Access
            <input value={accountMeta.societyVerified ? 'Verified (Malir)' : 'Locked'} disabled />
          </label>
          <label>
            Email Verification
            <input value={user.emailVerified ? 'Verified' : 'Unverified'} disabled />
          </label>
        </div>
      </section>

      {/* Email Verification & Secure Email Update */}
      <form className="profile-form" onSubmit={handleEmailUpdate}>
        <p className="eyebrow eyebrow--dark">
          <span />
          EMAIL &amp; VERIFICATION
        </p>
        <div className="profile-grid">
          <label>
            New Email Address
            <input
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="new@example.com"
              required
            />
          </label>
          <label>
            Current Password (for verification)
            <input
              type="password"
              value={emailPassword}
              onChange={(e) => setEmailPassword(e.target.value)}
              placeholder="Required if session is older"
            />
          </label>
        </div>
        {emailErr && <p className="auth-error">{emailErr}</p>}
        {emailMsg && (
          <p className="listing-sent">
            <CheckCircle2 size={15} /> {emailMsg}
          </p>
        )}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="submit" className="account-submit" disabled={emailBusy} style={{ flex: 1 }}>
            {emailBusy ? <LoaderCircle size={16} className="spin-icon" /> : <MailCheck size={16} />}
            Send Email Update Verification
          </button>
          {!user.emailVerified && (
            <button
              type="button"
              className="profile-back-link"
              onClick={handleResendVerification}
            >
              Resend Verification Email
            </button>
          )}
        </div>
      </form>

      {/* Change Password */}
      <form className="profile-form" onSubmit={handlePasswordChange}>
        <p className="eyebrow eyebrow--dark">
          <span />
          CHANGE PASSWORD
        </p>
        <div className="profile-grid">
          <label>
            Current Password
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </label>
          <label>
            New Password
            <input
              type="password"
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </label>
          <label>
            Confirm New Password
            <input
              type="password"
              minLength={6}
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              required
            />
          </label>
        </div>
        {pwErr && <p className="auth-error">{pwErr}</p>}
        {pwMsg && (
          <p className="listing-sent">
            <CheckCircle2 size={15} /> {pwMsg}
          </p>
        )}
        <button type="submit" className="account-submit" disabled={pwBusy}>
          {pwBusy ? <LoaderCircle size={16} className="spin-icon" /> : <KeyRound size={16} />}
          Update Password
        </button>
      </form>
    </div>
  );
}

function ProfileShell() {
  const { role } = useCurrentUser();
  const allowedIds = getWorkspaceTabsForRole(role);
  const navItems = WORKSPACE_NAV_ITEMS.filter((t) => allowedIds.includes(t.id));

  return (
    <AppShell title="My Profile & Role" navItems={navItems}>
      <ProfileForm />
    </AppShell>
  );
}

export default function ProfilePage() {
  return (
    <ProtectedPage>
      <ProfileShell />
    </ProtectedPage>
  );
}
