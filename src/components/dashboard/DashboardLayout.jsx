import React, { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  Users,
  CreditCard,
  Wrench,
  BarChart3,
  Globe,
  Settings,
  Bell,
  Search,
  LogOut,
  ChevronDown,
  Menu,
  X,
  ShieldAlert,
  ArrowRight,
  CheckCircle,
  UserPlus,
} from 'lucide-react';
import Brand from '../Brand';
import { useAuth } from '../../context/AuthContext';
import { useFirebaseApi } from '../../api/client';

export default function DashboardLayout() {
  const { user, organization, role, switchRole, logout, unreadNotifications } = useAuth();
  const fb = useFirebaseApi();
  const location = useLocation();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [notifDrawerOpen, setNotifDrawerOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);

  const loadNotifications = async () => {
    try {
      const notifs = await fb.getNotifications();
      setNotifications(notifs || []);
      setNotifDrawerOpen(true);
    } catch (e) {
      setNotifDrawerOpen(true);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await fb.markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (e) {
      console.error(e);
    }
  };

  const handleRoleSwitch = async (newRole) => {
    setRoleMenuOpen(false);
    try {
      await switchRole(newRole);
      navigate('/app');
    } catch (err) {
      alert('Could not switch role: ' + err.message);
    }
  };

  // Nav items configured per role
  const navItems = [
    { label: 'Overview', to: '/app', icon: LayoutDashboard },
    { label: 'Properties & Units', to: '/app/properties', icon: Building2 },
    { label: 'Tenants', to: '/app/tenants', icon: Users },
    { label: 'Rent & Payments', to: '/app/finance', icon: CreditCard },
    { label: 'Maintenance', to: '/app/maintenance', icon: Wrench },
    { label: 'Marketplace Listings', to: '/app/marketplace-management', icon: Globe },
    { label: 'Reports & Analytics', to: '/app/reports', icon: BarChart3 },
    ...(role === 'owner' ? [{ label: 'Team & Invites', to: '/app/team', icon: UserPlus }] : []),
    ...(user?.roles?.includes('superadmin') || role === 'superadmin'
      ? [{ label: 'Super Admin', to: '/app/admin', icon: ShieldAlert }]
      : []),
    { label: 'Settings', to: '/app/settings', icon: Settings },
  ];

  const roleColors = {
    owner: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    manager: 'bg-blue-50 text-blue-800 border-blue-200',
    agent: 'bg-purple-50 text-purple-800 border-purple-200',
    tenant: 'bg-amber-50 text-amber-800 border-amber-200',
    staff: 'bg-orange-50 text-orange-800 border-orange-200',
    superadmin: 'bg-red-50 text-red-800 border-red-200',
  };

  return (
    <div className="min-h-screen bg-[#f5f8f8] flex text-[#18393d]">
      {/* Sidebar Desktop */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-[#e2edee] flex flex-col justify-between transition-transform lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-5 flex flex-col h-full">
          {/* Logo & Close */}
          <div className="flex items-center justify-between pb-5 border-b border-[#edf3f3]">
            <Brand to="/app" />
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 text-[#547579] rounded-lg hover:bg-[#f3f8f8]"
            >
              <X size={18} />
            </button>
          </div>

          {/* Organization Switcher Card */}
          <div className="mt-4 p-3 rounded-2xl bg-[#f8fbfb] border border-[#e4eded]">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#73979b]">WORKSPACE</div>
            <div className="font-['Manrope'] font-bold text-xs text-[#0b2e33] truncate mt-0.5">
              {organization?.name || "Ahmed Khan's Portfolio"}
            </div>
            <div className="text-[10px] text-[#81a1a4] truncate">
              {organization?.city || 'Karachi, Pakistan'}
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="mt-5 space-y-1 flex-1 overflow-y-auto">
            {navItems.map(({ label, to, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/app'}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-[#0b2e33] text-white shadow-sm'
                      : 'text-[#56767a] hover:text-[#0b2e33] hover:bg-[#f3f8f8]'
                  }`
                }
              >
                <Icon size={17} />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>

          {/* Bottom Profile & Role Bar */}
          <div className="pt-4 border-t border-[#edf3f3] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
                  alt=""
                  className="size-9 rounded-xl object-cover shrink-0 ring-1 ring-[#e2eded]"
                />
                <div className="min-w-0">
                  <div className="font-['Manrope'] font-bold text-xs text-[#0b2e33] truncate">
                    {user?.name || 'Ahmed Khan'}
                  </div>
                  <span className="text-[10px] text-[#719295] truncate block">{user?.email}</span>
                </div>
              </div>
              <button
                onClick={logout}
                title="Sign Out"
                className="p-1.5 rounded-lg text-[#719295] hover:text-red-600 hover:bg-red-50 transition"
              >
                <LogOut size={16} />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#e2edee] h-16 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#e2edee] text-[#4f7377]"
              aria-label="Open sidebar"
            >
              <Menu size={18} />
            </button>

            {/* Public Website Shortcut */}
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-[#54797e] hover:text-[#0b2e33] transition"
            >
              <Globe size={14} /> View Marketplace Website
            </Link>
          </div>

          <div className="flex items-center gap-3">
            {/* Interactive Role Switcher Pill */}
            <div className="relative">
              <button
                onClick={() => setRoleMenuOpen(!roleMenuOpen)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition shadow-sm ${
                  roleColors[role] || 'bg-gray-50 text-gray-800 border-gray-200'
                }`}
              >
                <span>Role: <b>{role?.toUpperCase()}</b></span>
                <ChevronDown size={14} />
              </button>

              {roleMenuOpen && (
                <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl border border-[#e2edee] shadow-xl p-2 z-50 space-y-1">
                  <div className="px-2.5 py-1 text-[10px] font-bold text-[#719295] uppercase tracking-wider">
                    Switch Active Role
                  </div>
                  {[
                    { id: 'owner', label: '👑 Owner / Landlord' },
                    { id: 'manager', label: '🏢 Property Manager' },
                    { id: 'agent', label: '💼 Real Estate Agent' },
                    { id: 'tenant', label: '🏠 Tenant Portal' },
                    { id: 'staff', label: '🔧 Maintenance Staff' },
                    { id: 'superadmin', label: '⚡ Super Admin' },
                  ].map((r) => (
                    <button
                      key={r.id}
                      onClick={() => handleRoleSwitch(r.id)}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition ${
                        role === r.id ? 'bg-[#0b2e33] text-white' : 'text-[#4c7074] hover:bg-[#f4f8f8]'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Notifications Button */}
            <button
              onClick={loadNotifications}
              className="relative p-2 rounded-xl border border-[#e2edee] text-[#52767a] hover:bg-[#f4f8f8] transition"
              aria-label="Notifications"
            >
              <Bell size={17} />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 size-4 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center">
                  {unreadNotifications}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Dynamic Page Outlet */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          <Outlet />
        </main>
      </div>

      {/* Notifications Drawer */}
      {notifDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-white h-full shadow-2xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#edf3f3]">
                <h3 className="font-['Manrope'] font-bold text-base text-[#0b2e33]">Notifications</h3>
                <button onClick={() => setNotifDrawerOpen(false)} className="p-1 text-[#6e8f93]">
                  <X size={18} />
                </button>
              </div>

              <div className="mt-4 space-y-3 overflow-y-auto max-h-[75vh]">
                {notifications.length > 0 ? (
                  notifications.map((n) => (
                    <div
                      key={n.id || n._id}
                      className={`p-3 rounded-xl border text-xs space-y-1 ${
                        n.read ? 'bg-white border-[#edf3f3] text-[#719295]' : 'bg-[#eaf4f4] border-[#d2e8ea] text-[#0b2e33]'
                      }`}
                    >
                      <b className="block text-xs font-bold">{n.title}</b>
                      <p className="text-[11px] leading-relaxed">{n.message}</p>
                      <span className="text-[10px] text-[#719295] block mt-1">
                        {new Date(n.createdAt).toLocaleTimeString()}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-center py-10 text-xs text-[#719295]">No notifications at this time.</p>
                )}
              </div>
            </div>

            <button
              onClick={handleMarkAllRead}
              className="w-full py-2.5 rounded-xl border border-[#dce7e8] text-xs font-bold text-[#355f64] hover:bg-[#f4f8f8]"
            >
              Mark All as Read
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
