import React, { createContext, useContext, useState, useEffect } from 'react';
import { useTheme } from './ThemeContext';
import { authService } from '../services/domainServices';

const AuthContext = createContext();

export const ADMIN_ROLES = ['SUPER_ADMIN', 'ADMIN', 'SUPPORT', 'ANALYST'];

export function isAdminRole(role) {
  return ADMIN_ROLES.includes((role || '').toUpperCase());
}

export function AuthProvider({ children }) {
  const { setTheme } = useTheme();
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('nd_user');
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === 'nd_user') {
        setUser(e.newValue ? JSON.parse(e.newValue) : null);
      }
      if (e.key === 'nd_token' && !e.newValue) {
        setUser(null);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const loginSuccess = (authData) => {
    localStorage.setItem('nd_token', authData.token);
    if (authData.refreshToken) {
      localStorage.setItem('nd_refresh_token', authData.refreshToken);
    }
    localStorage.setItem('nd_user', JSON.stringify(authData.user));
    setUser(authData.user);
    if (authData.user?.themePreference) {
      setTheme(authData.user.themePreference);
    }
  };

  const updateUser = (updated) => {
    const merged = { ...user, ...updated };
    localStorage.setItem('nd_user', JSON.stringify(merged));
    setUser(merged);
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch {
      // Ignore network errors on sign-out
    }
    localStorage.removeItem('nd_token');
    localStorage.removeItem('nd_refresh_token');
    localStorage.removeItem('nd_user');
    sessionStorage.clear();
    setUser(null);
    window.location.replace('/');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isAdmin: isAdminRole(user?.role),
        loginSuccess,
        updateUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
