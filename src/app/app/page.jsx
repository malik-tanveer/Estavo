'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import {
  BadgeCheck,
  Building2,
  Heart,
  Home,
  LogOut,
  MapPin,
  Phone,
  ShieldCheck,
  UserRoundPen,
} from 'lucide-react';
import SiteHeader from '../ui/SiteHeader';
import SiteFooter from '../ui/SiteFooter';
import ProtectedPage from '../ui/ProtectedPage';
import { useCurrentUser } from '../ui/AuthProvider';
import { auth } from '../../lib/firebase';
import ListingsManager from '../ui/workspace/ListingsManager';
import FavoritesAndInquiries from '../ui/workspace/FavoritesAndInquiries';
import AgentApplicationPanel from '../ui/workspace/AgentApplicationPanel';
import BuildingOperationsPanel from '../ui/workspace/BuildingOperationsPanel';

const TABS = [
  ['listings', 'My Listings (Sell / Rent)', Home],
  ['saved', 'Favorites & Inquiries', Heart],
  ['buildings', 'Buildings & Operations', Building2],
  ['agent', 'Agent / Broker Application', BadgeCheck],
];

function WorkspaceShell() {
  const { user, profile, isAdmin } = useCurrentUser();
  const router = useRouter();
  const [tab, setTab] = useState('listings');

  useEffect(() => {
    const type = profile?.accountType;
    if (type === 'buyer') setTab('saved');
    else if (type === 'owner' || type === 'manager') setTab('buildings');
    else if (type === 'agent') setTab('agent');
    else setTab('listings');
  }, [profile?.accountType]);

  const handleLogout = async () => {
    if (auth) await signOut(auth);
    router.replace('/login');
  };

  const firstName = (profile?.name || user?.displayName || '').split(' ')[0];

  return (
    <>
      <SiteHeader />
      <main className="dashboard-page">
        <div className="dashboard-welcome">
          <div>
            <p className="eyebrow eyebrow--dark">
              <span />
              {(profile?.accountType || 'MEMBER').toUpperCase()} WORKSPACE
            </p>
            <h1>Welcome{firstName ? `, ${firstName}` : ''}</h1>
            <p>Manage your ESTAVO properties, inquiries, buildings, and account profile.</p>
            <div className="dashboard-meta">
              {profile?.companyName && (
                <span>
                  <Building2 size={14} /> {profile.companyName}
                </span>
              )}
              {(profile?.city || profile?.country) && (
                <span>
                  <MapPin size={14} /> {[profile.city, profile.country].filter(Boolean).join(', ')}
                </span>
              )}
              {profile?.phone && (
                <span>
                  <Phone size={14} /> {profile.phone}
                </span>
              )}
            </div>
          </div>

          <div className="dashboard-controls">
            {isAdmin && (
              <Link href="/dashboard" className="topbar-cta">
                <ShieldCheck size={16} /> Admin Dashboard
              </Link>
            )}
            <Link href="/app/profile" className="profile-edit">
              <UserRoundPen size={16} /> Edit Profile
            </Link>
            <button onClick={handleLogout} className="logout-button">
              <LogOut size={16} /> Log out
            </button>
          </div>
        </div>

        <div className="workspace-tabs" role="tablist">
          {TABS.map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              className={`workspace-tab ${tab === id ? 'is-active' : ''}`}
              onClick={() => setTab(id)}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>

        {tab === 'listings' && <ListingsManager />}
        {tab === 'saved' && <FavoritesAndInquiries />}
        {tab === 'buildings' && <BuildingOperationsPanel />}
        {tab === 'agent' && <AgentApplicationPanel />}
      </main>
      <SiteFooter />
    </>
  );
}

export default function AppWorkspacePage() {
  return (
    <ProtectedPage requireCompleteProfile={true}>
      <WorkspaceShell />
    </ProtectedPage>
  );
}
