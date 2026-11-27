import React, { useLayoutEffect, useRef } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { gsap } from 'gsap';
import { AuthProvider, useAuth } from '../context/AuthContext';

// Public Pages
import HomePage from '../pages/public/HomePage';
import AgentsPage from '../pages/public/AgentsPage';
import AboutPage from '../pages/public/AboutPage';
import ContactPage from '../pages/public/ContactPage';
import PropertyDetailsPage from '../pages/public/PropertyDetailsPage';
import LegalPage from '../pages/public/LegalPage';
import HelpPage from '../pages/public/HelpPage';
import NotFoundPage from '../pages/public/NotFoundPage';

// Auth Pages
import LoginPage from '../pages/auth/LoginPage';
import SignupPage from '../pages/auth/SignupPage';

// Dashboard Pages
import DashboardLayout from '../components/dashboard/DashboardLayout';
import OverviewPage from '../pages/dashboard/OverviewPage';
import PropertiesPage from '../pages/dashboard/PropertiesPage';
import PropertyDetailPage from '../pages/dashboard/PropertyDetailPage';
import TenantsPage from '../pages/dashboard/TenantsPage';
import FinancePage from '../pages/dashboard/FinancePage';
import MaintenancePage from '../pages/dashboard/MaintenancePage';
import MarketplaceManagementPage from '../pages/dashboard/MarketplaceManagementPage';
import ReportsPage from '../pages/dashboard/ReportsPage';
import AdminPage from '../pages/dashboard/AdminPage';
import SettingsPage from '../pages/dashboard/SettingsPage';
import InviteMembersPage from '../pages/dashboard/InviteMembersPage';
import AgentDashboardPage from '../pages/dashboard/AgentDashboardPage';

function ProtectedRoute({ children }) {
  const { user, loading, isDemo } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f5f8f8]">
        <div className="w-8 h-8 rounded-full border-2 border-[#0b2e33] border-t-transparent animate-spin" />
      </div>
    );
  }
  if (!user && !isDemo) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default function App() {
  const location = useLocation();
  const routeRef = useRef(null);

  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const context = gsap.context(() => {
      gsap.fromTo('.app-route > *', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.32, ease: 'power1.out', clearProps: 'all' });
    }, routeRef);
    return () => context.revert();
  }, [location.pathname]);

  return (
    <AuthProvider>
      <div ref={routeRef} className="app-route">
      <Routes>
        {/* Public Website & Marketplace */}
        <Route path="/" element={<HomePage />} />
        <Route path="/agents" element={<AgentsPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/help" element={<HelpPage />} />
        <Route path="/dashboard" element={<AgentDashboardPage />} />
        <Route path="/privacy" element={<LegalPage type="privacy" />} />
        <Route path="/terms" element={<LegalPage type="terms" />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />

        {/* 404 Notfound */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      </div>
    </AuthProvider>
  );
}
