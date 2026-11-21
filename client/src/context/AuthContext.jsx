import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('estavo_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [organization, setOrganization] = useState(() => {
    try {
      const stored = localStorage.getItem('estavo_org');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(true);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  useEffect(() => {
    async function loadSession() {
      const token = api.getToken();
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const data = await api.getMe();
        if (data.user) {
          setUser(data.user);
          localStorage.setItem('estavo_user', JSON.stringify(data.user));
        }
        if (data.organization) {
          setOrganization(data.organization);
          localStorage.setItem('estavo_org', JSON.stringify(data.organization));
        }
        setUnreadNotifications(data.unreadNotifications || 0);
      } catch (err) {
        console.warn('Session check warning:', err.message);
      } finally {
        setLoading(false);
      }
    }

    loadSession();
  }, []);

  const login = async (email, password) => {
    const data = await api.login(email, password);
    setUser(data.user);
    setOrganization(data.organization);
    localStorage.setItem('estavo_user', JSON.stringify(data.user));
    if (data.organization) {
      localStorage.setItem('estavo_org', JSON.stringify(data.organization));
    }
    return data;
  };

  const register = async (formData) => {
    const data = await api.register(formData);
    setUser(data.user);
    setOrganization(data.organization);
    localStorage.setItem('estavo_user', JSON.stringify(data.user));
    if (data.organization) {
      localStorage.setItem('estavo_org', JSON.stringify(data.organization));
    }
    return data;
  };

  const switchRole = async (targetRole) => {
    const data = await api.switchRole(targetRole);
    setUser(data.user);
    localStorage.setItem('estavo_user', JSON.stringify(data.user));
    return data;
  };

  const logout = () => {
    api.logout();
    setUser(null);
    setOrganization(null);
    window.location.href = '/';
  };

  const refreshUser = async () => {
    try {
      const data = await api.getMe();
      if (data.user) {
        setUser(data.user);
        localStorage.setItem('estavo_user', JSON.stringify(data.user));
      }
      if (data.organization) {
        setOrganization(data.organization);
        localStorage.setItem('estavo_org', JSON.stringify(data.organization));
      }
      setUnreadNotifications(data.unreadNotifications || 0);
    } catch (e) {
      // silent
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        organization,
        role: user?.currentRole || user?.roles?.[0] || 'owner',
        loading,
        unreadNotifications,
        login,
        register,
        switchRole,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
