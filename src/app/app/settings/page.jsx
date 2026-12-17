'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  ArrowLeft,
  Bell,
  CheckCircle2,
  LoaderCircle,
  Lock,
  Settings,
  ShieldCheck,
  UserRoundPen,
} from 'lucide-react';
import ProtectedPage from '../../ui/ProtectedPage';
import { useCurrentUser } from '../../ui/AuthProvider';
import { db } from '../../../lib/firebase';
import { getWorkspaceTabsForRole, ROLE_LABELS } from '../../../lib/rbac';
import AppShell from '../../ui/workspace/AppShell';
import { WORKSPACE_NAV_ITEMS } from '../page';

function SettingsContent() {
  const { user, profile, role, isAdmin, refreshProfile } = useCurrentUser();
  const [prefs, setPrefs] = useState({
    rentReminders: true,
    agreementExpiry: true,
    maintenanceUpdates: true,
    accountAlerts: true,
  });
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (profile?.notificationPreferences) {
      setPrefs((prev) => ({
        ...prev,
        ...profile.notificationPreferences,
      }));
    }
  }, [profile]);

  const savePreferences = async (e) => {
    e.preventDefault();
    if (!db || !user) return;
    setBusy(true);
    setSaved('');
    setError('');
    try {
      await setDoc(
        doc(db, 'users', user.uid),
        {
          notificationPreferences: prefs,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      await refreshProfile(user);
      setSaved('Notification preferences saved.');
    } catch (err) {
      setError(err.message || 'Could not save settings.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="account-card account-card--wide" style={{ display: 'grid', gap: 22 }}>
      <div className="profile-form">
        <div className="profile-form__top">
          <div>
            <p className="eyebrow eyebrow--dark">
              <span />
              ACCOUNT SETTINGS
            </p>
            <h1>Workspace &amp; Security Settings</h1>
          </div>
          <Link href={isAdmin ? '/admin-dashboard' : '/app'} className="profile-back-link">
            <ArrowLeft size={15} />
            Back to workspace
          </Link>
        </div>

        <div className="profile-grid">
          <label>
            Signed-in Email
            <input value={user?.email || ''} disabled />
          </label>
          <label>
            Role
            <input value={ROLE_LABELS[role] || role} disabled />
          </label>
          <label>
            Email Verification
            <input value={user?.emailVerified ? 'Verified' : 'Pending Verification'} disabled />
          </label>
          <label>
            Account Status
            <input value={(profile?.accountStatus || 'active').toUpperCase()} disabled />
          </label>
        </div>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link href="/app/profile" className="profile-back-link">
            <UserRoundPen size={15} /> Edit Personal Profile
          </Link>
          <Link href="/app/profile" className="profile-back-link">
            <Lock size={15} /> Change Password &amp; Email
          </Link>
        </div>
      </div>

      <form className="profile-form" onSubmit={savePreferences}>
        <p className="eyebrow eyebrow--dark">
          <span />
          NOTIFICATION PREFERENCES
        </p>
        <div style={{ display: 'grid', gap: 12 }}>
          <label className="auth-checkbox-row">
            <input
              type="checkbox"
              checked={prefs.rentReminders}
              onChange={(e) => setPrefs({ ...prefs, rentReminders: e.target.checked })}
            />
            <span>Rent due &amp; payment recorded notifications</span>
          </label>
          <label className="auth-checkbox-row">
            <input
              type="checkbox"
              checked={prefs.agreementExpiry}
              onChange={(e) => setPrefs({ ...prefs, agreementExpiry: e.target.checked })}
            />
            <span>Rental agreement expiry &amp; renewal alerts</span>
          </label>
          <label className="auth-checkbox-row">
            <input
              type="checkbox"
              checked={prefs.maintenanceUpdates}
              onChange={(e) => setPrefs({ ...prefs, maintenanceUpdates: e.target.checked })}
            />
            <span>Maintenance request &amp; task status updates</span>
          </label>
          <label className="auth-checkbox-row">
            <input
              type="checkbox"
              checked={prefs.accountAlerts}
              onChange={(e) => setPrefs({ ...prefs, accountAlerts: e.target.checked })}
            />
            <span>Important account &amp; security alerts</span>
          </label>
        </div>

        {error && <p className="auth-error">{error}</p>}
        {saved && (
          <p className="listing-sent">
            <CheckCircle2 size={15} /> {saved}
          </p>
        )}

        <button className="account-submit" disabled={busy}>
          {busy ? <LoaderCircle size={16} className="spin-icon" /> : <Bell size={16} />}
          Save Notification Preferences
        </button>
      </form>

      <div className="profile-form">
        <p className="eyebrow eyebrow--dark">
          <span />
          SECURITY OVERVIEW
        </p>
        <p className="profile-role">
          <ShieldCheck size={16} />
          All workspace operations are protected by Firebase Authentication, Firestore Security Rules,
          and role-based access control.
        </p>
        <p className="profile-role">
          <Settings size={16} />
          User ID: <code>{user?.uid}</code>
        </p>
      </div>
    </div>
  );
}

function SettingsShell() {
  const { role } = useCurrentUser();
  const allowedIds = getWorkspaceTabsForRole(role);
  const navItems = WORKSPACE_NAV_ITEMS.filter((t) => allowedIds.includes(t.id));

  return (
    <AppShell title="Settings" navItems={navItems}>
      <SettingsContent />
    </AppShell>
  );
}

export default function SettingsPage() {
  return (
    <ProtectedPage>
      <SettingsShell />
    </ProtectedPage>
  );
}
