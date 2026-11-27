import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '../context/AuthContext';

// Public Pages
import HomePage from '../pages/public/HomePage';
import BuyPage from '../pages/public/BuyPage';
import RentPage from '../pages/public/RentPage';
import CommercialPage from '../pages/public/CommercialPage';
import SellPropertyPage from '../pages/public/SellPropertyPage';
import AgentsPage from '../pages/public/AgentsPage';
import AboutPage from '../pages/public/AboutPage';
import ContactPage from '../pages/public/ContactPage';
import PropertyDetailsPage from '../pages/public/PropertyDetailsPage';
import LegalPage from '../pages/public/LegalPage';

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
  return (
    <AuthProvider>
      <Routes>
        {/* Public Website & Marketplace */}
        <Route path="/" element={<HomePage />} />
        <Route path="/buy" element={<BuyPage />} />
        <Route path="/rent" element={<RentPage />} />
        <Route path="/commercial" element={<CommercialPage />} />
        <Route path="/sell" element={<SellPropertyPage />} />
        <Route path="/agents" element={<AgentsPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/property/:id" element={<PropertyDetailsPage />} />
        <Route path="/privacy" element={<LegalPage type="privacy" />} />
        <Route path="/terms" element={<LegalPage type="terms" />} />

        {/* Auth */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />

        {/* Demo - Public access to dashboard with sample data */}
        <Route
          path="/demo"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<OverviewPage />} />
          <Route path="properties" element={<PropertiesPage />} />
          <Route path="properties/:id" element={<PropertyDetailPage />} />
          <Route path="tenants" element={<TenantsPage />} />
          <Route path="finance" element={<FinancePage />} />
          <Route path="maintenance" element={<MaintenancePage />} />
          <Route path="marketplace-management" element={<MarketplaceManagementPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="admin" element={<AdminPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="team" element={<InviteMembersPage />} />
        </Route>

        {/* Authenticated Dashboard */}
        <Route
          path="/app"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<OverviewPage />} />
          <Route path="properties" element={<PropertiesPage />} />
          <Route path="properties/:id" element={<PropertyDetailPage />} />
          <Route path="tenants" element={<TenantsPage />} />
          <Route path="finance" element={<FinancePage />} />
          <Route path="maintenance" element={<MaintenancePage />} />
          <Route path="marketplace-management" element={<MarketplaceManagementPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="admin" element={<AdminPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="team" element={<InviteMembersPage />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
