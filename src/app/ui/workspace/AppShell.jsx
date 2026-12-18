'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import {
  Bell,
  Building2,
  ChevronDown,
  Globe,
  HelpCircle,
  KeyRound,
  LifeBuoy,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCw,
  Settings,
  ShieldCheck,
  UserRound,
  X,
} from 'lucide-react';
import { auth } from '../../../lib/firebase';
import { ROLE_LABELS, ROLES } from '../../../lib/rbac';
import { useCurrentUser } from '../AuthProvider';
import ThemeToggle from '../ThemeToggle';

export default function AppShell({
  title = 'Dashboard',
  navItems = [],
  activeTab = '',
  onSelectTab = null,
  unreadCount = 0,
  isAdminShell = false,
  onRefresh = null,
  children,
}) {
  const { user, profile, role, isAdmin } = useCurrentUser();
  const router = useRouter();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const handleLogout = async () => {
    setMenuOpen(false);
    if (auth) await signOut(auth);
    router.replace('/login');
  };

  const handleRefresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    try {
      if (onRefresh) {
        await onRefresh();
      } else {
        window.location.reload();
      }
    } finally {
      setRefreshing(false);
    }
  };

  const handleNavClick = (id) => {
    setMobileOpen(false);
    if (onSelectTab) {
      onSelectTab(id);
    } else if (isAdminShell) {
      router.push(`/admin-dashboard?tab=${id}`);
    } else {
      router.push(`/app?tab=${id}`);
    }
  };

  const displayName = profile?.name || user?.displayName || 'ESTAVO Member';
  const photoURL = profile?.photoURL || user?.photoURL || '';
  const roleLabel = isAdminShell ? 'Dashboard Admin' : ROLE_LABELS[role] || role || 'Member';
  const societyTitle = profile?.societyName || (isAdminShell ? 'ESTAVO HQ' : 'Unverified Society');
  const societySub = profile?.societyVerified || isAdminShell
    ? 'PKR (Rs) • Housing Society'
    : 'Access Locked • Enter Code';
  const initials = displayName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const adminNavGroups = [
    {
      label: 'At a glance',
      ids: ['overview'],
    },
    {
      label: 'Platform management',
      ids: ['societies', 'users', 'role_requests', 'properties', 'agents', 'staff'],
    },
    {
      label: 'System & account',
      ids: ['buildings', 'logs', 'profile'],
    },
  ];

  return (
    <div className={`estavo-app-shell ${collapsed ? 'is-collapsed' : ''}`}>
      {mobileOpen && (
        <div
          className="estavo-sidebar-backdrop"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`estavo-sidebar ${mobileOpen ? 'is-mobile-open' : ''}`}
        aria-label="Workspace navigation"
      >
        <div className="estavo-sidebar__head">
          <Link href={isAdminShell ? '/admin-dashboard' : '/app'} className="estavo-sidebar__brand">
            <img src="/brand-logo.jpg" alt="ESTAVO" />
            {!collapsed && (
              <div>
                <strong>ESTAVO</strong>
                <small>Property Management</small>
              </div>
            )}
          </Link>
          <button
            type="button"
            className="estavo-sidebar__mobile-close"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        {/* Society / Business Card */}
        {!collapsed && (
          <div className="estavo-society-card">
            <div className="estavo-society-card__icon">
              <Building2 size={17} />
            </div>
            <div className="estavo-society-card__meta">
              <strong>{societyTitle}</strong>
              <small>{societySub}</small>
            </div>
          </div>
        )}

        {!collapsed && (
          <p className="estavo-sidebar__group-label">
            {isAdminShell ? 'ADMINISTRATION' : 'OPERATIONS & PORTAL'}
          </p>
        )}

        {isAdminShell ? (
          <nav className="estavo-sidebar__nav estavo-sidebar__nav--grouped" aria-label="Admin navigation">
            {adminNavGroups.map((group) => {
              const items = navItems.filter(({ id }) => group.ids.includes(id));
              if (!items.length) return null;
              return (
                <div className="estavo-sidebar__nav-group" key={group.label}>
                  {!collapsed && <p className="estavo-sidebar__nav-label">{group.label}</p>}
                  {items.map(({ id, label, Icon }) => {
                    const isActive = activeTab === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        className={`estavo-sidebar__link ${isActive ? 'is-active' : ''}`}
                        onClick={() => handleNavClick(id)}
                        title={collapsed ? label : undefined}
                        aria-current={isActive ? 'page' : undefined}
                      >
                        <Icon size={18} />
                        {!collapsed && <span>{label}</span>}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </nav>
        ) : (
          <nav className="estavo-sidebar__nav">
            {navItems.map(({ id, label, Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  className={`estavo-sidebar__link ${isActive ? 'is-active' : ''}`}
                  onClick={() => handleNavClick(id)}
                  title={collapsed ? label : undefined}
                >
                  <Icon size={18} />
                  {!collapsed && <span>{label}</span>}
                  {!collapsed && id === 'notifications' && unreadCount > 0 && (
                    <span className="estavo-sidebar__badge">{unreadCount}</span>
                  )}
                </button>
              );
            })}
          </nav>
        )}

        <div className="estavo-sidebar__section">
          {!isAdminShell ? (
            <>
              <Link
                href="/app/profile"
                className={`estavo-sidebar__link ${pathname === '/app/profile' ? 'is-active' : ''}`}
                onClick={() => setMobileOpen(false)}
                title={collapsed ? 'Profile' : undefined}
              >
                <UserRound size={18} />
                {!collapsed && <span>My Profile</span>}
              </Link>
              <Link
                href="/app/profile/change-role"
                className={`estavo-sidebar__link ${pathname === '/app/profile/change-role' ? 'is-active' : ''}`}
                onClick={() => setMobileOpen(false)}
                title={collapsed ? 'Change Role' : undefined}
              >
                <RefreshCw size={18} />
                {!collapsed && <span>Change Role</span>}
              </Link>
              <Link
                href="/app/society/join"
                className={`estavo-sidebar__link ${pathname === '/app/society/join' ? 'is-active' : ''}`}
                onClick={() => setMobileOpen(false)}
                title={collapsed ? 'Join Society' : undefined}
              >
                <KeyRound size={18} />
                {!collapsed && <span>Society Membership</span>}
              </Link>
              <Link
                href="/app/settings"
                className={`estavo-sidebar__link ${pathname === '/app/settings' ? 'is-active' : ''}`}
                onClick={() => setMobileOpen(false)}
                title={collapsed ? 'Settings' : undefined}
              >
                <Settings size={18} />
                {!collapsed && <span>Settings</span>}
              </Link>
              {role === ROLES.SOCIETY_ADMIN && profile?.approvalStatus === 'approved' && (
                <Link
                  href="/society-admin"
                  className={`estavo-sidebar__link ${pathname === '/society-admin' ? 'is-active' : ''}`}
                  onClick={() => setMobileOpen(false)}
                  title={collapsed ? 'Society Admin' : undefined}
                >
                  <ShieldCheck size={18} />
                  {!collapsed && <span>Society Admin</span>}
                </Link>
              )}
              {isAdmin && (
                <Link
                  href="/admin-dashboard"
                  className={`estavo-sidebar__link ${pathname === '/admin-dashboard' ? 'is-active' : ''}`}
                  onClick={() => setMobileOpen(false)}
                  title={collapsed ? 'Platform Admin' : undefined}
                >
                  <ShieldCheck size={18} />
                  {!collapsed && <span>Platform Admin</span>}
                </Link>
              )}
            </>
          ) : (
            <Link
              href="/app"
              className="estavo-sidebar__link"
              onClick={() => setMobileOpen(false)}
              title={collapsed ? 'User Workspace' : undefined}
            >
              <UserRound size={18} />
              {!collapsed && <span>User Workspace</span>}
            </Link>
          )}
        </div>
      </aside>

      {/* Main Column */}
      <div className="estavo-app-main">
        <header className="estavo-app-topbar">
          <div className="estavo-app-topbar__left">
            <button
              type="button"
              className="estavo-icon-btn estavo-mobile-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={19} />
            </button>
            <button
              type="button"
              className="estavo-icon-btn estavo-desktop-collapse-btn"
              onClick={() => setCollapsed((v) => !v)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}
            </button>
            <div className="estavo-app-topbar__title">
              {isAdminShell ? (
                <>
                  <small>ESTAVO Admin Dashboard</small>
                  <h1>{title.replace(/^Admin\s*·\s*/, "")}</h1>
                </>
              ) : (
                <h1>{title}</h1>
              )}
            </div>
          </div>

          <div className="estavo-app-topbar__right">
            <ThemeToggle showLabel />
            <button
              type="button"
              className="estavo-icon-btn"
              onClick={handleRefresh}
              disabled={refreshing}
              aria-label="Refresh page"
              title="Refresh"
            >
              <RefreshCw size={18} className={refreshing ? 'spin-icon' : ''} />
            </button>
            {!isAdminShell && (
              <button
                type="button"
                className="estavo-icon-btn"
                onClick={() => handleNavClick('notifications')}
                aria-label="Notifications"
                title="Notifications"
              >
                <Bell size={18} />
                {unreadCount > 0 && <span className="estavo-dot-badge">{unreadCount}</span>}
              </button>
            )}

            {/* Corner User Dropdown Menu (SmartBizOS style) */}
            <div className="estavo-user-dropdown-wrap" ref={menuRef}>
              <button
                type="button"
                className="estavo-topbar-user"
                onClick={() => setMenuOpen((v) => !v)}
                aria-expanded={menuOpen}
              >
                <div className="estavo-sidebar__avatar">
                  {photoURL ? <img src={photoURL} alt={displayName} /> : <span>{initials || 'U'}</span>}
                </div>
                <div className="estavo-topbar-user__text">
                  <strong>{displayName.split(' ')[0]}</strong>
                  <small>{roleLabel}</small>
                </div>
                <ChevronDown size={14} />
              </button>

              {menuOpen && (
                <div className="estavo-user-dropdown" role="menu">
                  <div className="estavo-user-dropdown__head">
                    <div className="estavo-sidebar__avatar" style={{ width: 38, height: 38 }}>
                      {photoURL ? <img src={photoURL} alt={displayName} /> : <span>{initials || 'U'}</span>}
                    </div>
                    <div>
                      <strong>{displayName}</strong>
                      <small>{user?.email || ''}</small>
                    </div>
                  </div>
                  <div className="estavo-user-dropdown__items">
                    <Link href="/app/profile" onClick={() => setMenuOpen(false)} role="menuitem">
                      <UserRound size={15} /> My Profile
                    </Link>
                    <Link href="/app/profile/change-role" onClick={() => setMenuOpen(false)} role="menuitem">
                      <RefreshCw size={15} /> Change Role
                    </Link>
                    <Link href="/app/agent/apply" onClick={() => setMenuOpen(false)} role="menuitem">
                      <Building2 size={15} /> Agent Application
                    </Link>
                    <Link href="/help" onClick={() => setMenuOpen(false)} role="menuitem">
                      <HelpCircle size={15} /> Help &amp; Guides
                    </Link>
                    <Link href="/contact" onClick={() => setMenuOpen(false)} role="menuitem">
                      <LifeBuoy size={15} /> Support
                    </Link>
                    <Link href="/app/settings" onClick={() => setMenuOpen(false)} role="menuitem">
                      <Settings size={15} /> Settings
                    </Link>
                    <button type="button" onClick={handleLogout} className="is-danger" role="menuitem">
                      <LogOut size={15} /> Log Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="estavo-app-content">{children}</main>
      </div>
    </div>
  );
}
