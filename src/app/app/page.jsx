'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { sendEmailVerification } from 'firebase/auth';
import {
  ArrowRight,
  BarChart3,
  Bell,
  Building2,
  CircleDollarSign,
  Clock,
  FileText,
  Home,
  KeyRound,
  LayoutDashboard,
  Lock,
  PlusCircle,
  ShieldAlert,
  UserRoundPen,
  Users,
  Wrench,
} from 'lucide-react';
import ProtectedPage from '../ui/ProtectedPage';
import { useCurrentUser } from '../ui/AuthProvider';
import { getPortalRouteForRole, getWorkspaceTabsForRole, ROLE_LABELS, ROLES } from '../../lib/rbac';
import { requestSocietyMembership, validateSocietyCode } from '../../lib/society';
import AppShell from '../ui/workspace/AppShell';
import RoleDashboardOverview from '../ui/workspace/RoleDashboardOverview';
import PropertyManagementPanel from '../ui/workspace/PropertyManagementPanel';
import TenantManagementPanel from '../ui/workspace/TenantManagementPanel';
import RentalAgreementsPanel from '../ui/workspace/RentalAgreementsPanel';
import FinancialManagementPanel from '../ui/workspace/FinancialManagementPanel';
import MaintenanceManagementPanel from '../ui/workspace/MaintenanceManagementPanel';
import ReportsAnalyticsPanel from '../ui/workspace/ReportsAnalyticsPanel';
import NotificationsPanel from '../ui/workspace/NotificationsPanel';
import ListingsManager from '../ui/workspace/ListingsManager';
import FavoritesAndInquiries from '../ui/workspace/FavoritesAndInquiries';
import AgentApplicationPanel from '../ui/workspace/AgentApplicationPanel';

export const WORKSPACE_NAV_ITEMS = [
  { id: 'overview', label: 'Dashboard', Icon: LayoutDashboard },
  { id: 'properties', label: 'Properties & Units', Icon: Building2 },
  { id: 'tenants', label: 'Tenants', Icon: Users },
  { id: 'agreements', label: 'Agreements', Icon: FileText },
  { id: 'finance', label: 'Rent & Finance', Icon: CircleDollarSign },
  { id: 'maintenance', label: 'Maintenance', Icon: Wrench },
  { id: 'reports', label: 'Reports', Icon: BarChart3 },
  { id: 'notifications', label: 'Notifications', Icon: Bell },
  { id: 'marketplace', label: 'Marketplace', Icon: Home },
];

function SocietyAccessGate({ onSuccess }) {
  const { user, profile, role, refreshProfile } = useCurrentUser();
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submitCode = async (e) => {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      const society = await validateSocietyCode(code);
      if (!society) {
        throw new Error(
          'Invalid, expired, or inactive Society Code. Without a valid Society Code, this account has no access to any Society data.'
        );
      }
      await requestSocietyMembership({ user, profile, society, requestedRole: role });
      await refreshProfile(user);
      onSuccess?.();
    } catch (error) {
      setErr(error.message || 'Could not verify society code.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="account-card" style={{ maxWidth: 540, margin: '40px auto' }}>
      <form className="account-form" onSubmit={submitCode}>
        <p className="eyebrow eyebrow--dark">
          <span />
          SOCIETY ACCESS GATE
        </p>
        <h1>Join a Society to Continue</h1>
        <p className="account-form__intro">
          Enter your Society Code (for example <code>MALIR-2026</code>) to submit a membership
          request. Private Society data remains locked until your membership and role are approved.
        </p>
        <label>
          Society Code *
          <input
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="e.g. MALIR-2026"
          />
        </label>
        {err && <p className="auth-error">{err}</p>}
        <button className="account-submit" disabled={busy}>
          <KeyRound size={16} />
          Validate Society Code
          <ArrowRight size={16} />
        </button>
        <p className="auth-switch">
          Registering a new Housing Society?{' '}
          <Link href="/societies/register">Submit Society Application</Link>
        </p>
      </form>
    </div>
  );
}

function WorkspaceShell() {
  const { user, profile, role, isAdmin } = useCurrentUser();
  const [tab, setTab] = useState('overview');
  const [unreadCount, setUnreadCount] = useState(0);
  const [verifyMsg, setVerifyMsg] = useState('');

  const allowedIds = getWorkspaceTabsForRole(role);
  const visibleTabs = WORKSPACE_NAV_ITEMS.filter((t) => allowedIds.includes(t.id));

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const qTab = params.get('tab');
      if (qTab && allowedIds.includes(qTab)) {
        setTab(qTab);
      }
    }
  }, [allowedIds]);

  useEffect(() => {
    if (!allowedIds.includes(tab)) {
      setTab(allowedIds[0] || 'overview');
    }
  }, [allowedIds, tab]);

  const resendVerification = async () => {
    if (!user) return;
    try {
      await sendEmailVerification(user);
      setVerifyMsg('Verification email sent! Check your inbox.');
    } catch (e) {
      setVerifyMsg(e.message || 'Could not send verification email.');
    }
  };

  const handleUnreadChange = useCallback((count) => {
    setUnreadCount(count);
  }, []);

  const firstName = (profile?.name || user?.displayName || '').split(' ')[0];
  const currentTabObj = visibleTabs.find((t) => t.id === tab);

  const societyVerified = isAdmin || Boolean(profile?.societyVerified);
  const profileComplete = isAdmin || Boolean(profile?.profileComplete);
  const adminApproved = isAdmin || profile?.approvalStatus === 'approved';

  // Gate 1: Society Cheat Code ("Malir")
  if (!societyVerified) {
    return (
      <AppShell title="Society Access Locked" navItems={[]}>
        <SocietyAccessGate />
      </AppShell>
    );
  }

  // Gate 2: Complete Profile & Select Role
  if (!profileComplete) {
    return (
      <AppShell title="Complete Profile & Role" navItems={[]}>
        <div className="empty-state" style={{ maxWidth: 560, margin: '40px auto' }}>
          <UserRoundPen size={30} />
          <h3>Complete Your Profile &amp; Select Your Role</h3>
          <p>
            Before accessing the {profile?.societyName || 'Malir'} portal, please tell us who you are
            (Property Owner, Buyer, Tenant, Property Manager, Maintenance Staff, or Agent) and complete
            your profile.
          </p>
          <Link href="/app/profile" className="topbar-cta">
            Go to Profile &amp; Role Setup <ArrowRight size={15} />
          </Link>
        </div>
      </AppShell>
    );
  }

  // Gate 3: Admin Approval Required
  if (!adminApproved) {
    return (
      <AppShell title="Pending Admin Approval" navItems={[]}>
        <div className="empty-state" style={{ maxWidth: 580, margin: '40px auto' }}>
          {profile?.approvalStatus === 'rejected' ? <ShieldAlert size={30} /> : <Clock size={30} />}
          <h3>
            {profile?.approvalStatus === 'rejected'
              ? 'Application Not Approved'
              : 'Waiting for Admin Approval'}
          </h3>
          <p>
            Your role request as <strong>{ROLE_LABELS[role] || role}</strong> in{' '}
            <strong>{profile?.societyName || 'Malir'}</strong> is currently{' '}
            <strong>{(profile?.approvalStatus || 'pending').toUpperCase()}</strong>. Once the
            Administrator or Operations PION reviews and approves your profile, your full portal will
            unlock automatically.
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
            <Link href="/app/profile" className="profile-back-link">
              <UserRoundPen size={14} /> View / Edit Profile
            </Link>
            <Link href="/contact" className="profile-back-link">
              <Lock size={14} /> Contact Admin Support
            </Link>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      title={currentTabObj?.label || 'Dashboard'}
      navItems={visibleTabs}
      activeTab={tab}
      onSelectTab={setTab}
      unreadCount={unreadCount}
    >
      {user && !user.emailVerified && (
        <div className="estavo-verify-banner">
          <span>
            Your email address (<strong>{user.email}</strong>) is not verified yet.
            {verifyMsg ? ` — ${verifyMsg}` : ''}
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="profile-back-link" onClick={resendVerification}>
              Resend Verification
            </button>
            <button
              type="button"
              className="profile-back-link"
              onClick={() => user.reload().then(() => window.location.reload())}
            >
              I Verified
            </button>
          </div>
        </div>
      )}

      {tab === 'overview' && (
        <div className="estavo-hero-banner" style={{ marginBottom: 22 }}>
          <div>
            <span className="estavo-hero-banner__tag">
              {profile?.societyName || 'ESTAVO'} · {(ROLE_LABELS[role] || role || 'MEMBER').toUpperCase()}
            </span>
            <h1>
              {role === ROLES.BUYER
                ? 'Your Buyer Portal'
                : role === ROLES.TENANT
                ? 'Your Tenant Portal'
                : role === ROLES.MAINTENANCE_STAFF
                ? 'Maintenance Operations Portal'
                : role === ROLES.AGENT
                ? 'Property Agent Portal'
                : role === ROLES.PROPERTY_MANAGER
                ? 'Property Manager Portal'
                : 'Your society at a glance'}
            </h1>
            <p>
              Welcome{firstName ? `, ${firstName}` : ''} —{' '}
              {role === ROLES.BUYER
                ? 'explore verified properties, track favorites, and manage your purchase inquiries.'
                : role === ROLES.TENANT
                ? 'view your lease, rent records, payment history, and maintenance requests.'
                : role === ROLES.MAINTENANCE_STAFF
                ? 'review assigned maintenance jobs and update completion progress.'
                : role === ROLES.AGENT
                ? 'manage your property listings, client leads, and marketplace presence.'
                : `live snapshot of ${profile?.societyName || 'your society'} operations.`}
            </p>
          </div>
          <div className="estavo-hero-banner__actions">
            {allowedIds.includes('properties') && (
              <button
                type="button"
                className="estavo-banner-btn"
                onClick={() => setTab('properties')}
              >
                <Building2 size={15} /> Manage Properties
              </button>
            )}
            {allowedIds.includes('finance') && role === ROLES.TENANT && (
              <button
                type="button"
                className="estavo-banner-btn"
                onClick={() => setTab('finance')}
              >
                <CircleDollarSign size={15} /> Rent &amp; Payments
              </button>
            )}
            {allowedIds.includes('marketplace') && (role === ROLES.BUYER || role === ROLES.AGENT) && (
              <button
                type="button"
                className="estavo-banner-btn estavo-banner-btn--primary"
                onClick={() => setTab('marketplace')}
              >
                <Home size={15} /> Marketplace
              </button>
            )}
            {allowedIds.includes('maintenance') && (
              <button
                type="button"
                className="estavo-banner-btn estavo-banner-btn--primary"
                onClick={() => setTab('maintenance')}
              >
                <PlusCircle size={15} /> Maintenance
              </button>
            )}
            {(role === ROLES.SOCIETY_ADMIN || isAdmin) && (
              <Link
                href={getPortalRouteForRole(role, profile)}
                className="estavo-banner-btn"
              >
                <KeyRound size={15} /> {isAdmin ? 'Admin Console' : 'Society Admin'}
              </Link>
            )}
          </div>
        </div>
      )}

      {tab === 'overview' && <RoleDashboardOverview onNavigateTab={setTab} />}
      {tab === 'properties' && <PropertyManagementPanel />}
      {tab === 'tenants' && <TenantManagementPanel />}
      {tab === 'agreements' && <RentalAgreementsPanel />}
      {tab === 'finance' && <FinancialManagementPanel />}
      {tab === 'maintenance' && <MaintenanceManagementPanel />}
      {tab === 'reports' && <ReportsAnalyticsPanel />}
      {tab === 'notifications' && (
        <NotificationsPanel onNavigateTab={setTab} onUnreadChange={handleUnreadChange} />
      )}
      {tab === 'marketplace' && (
        <div style={{ display: 'grid', gap: 28 }}>
          <ListingsManager />
          <FavoritesAndInquiries />
          <AgentApplicationPanel />
        </div>
      )}
    </AppShell>
  );
}

export default function AppWorkspacePage() {
  return (
    <ProtectedPage>
      <WorkspaceShell />
    </ProtectedPage>
  );
}
