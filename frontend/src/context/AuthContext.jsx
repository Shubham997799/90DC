import React, { createContext, useContext, useState } from 'react';
import { useTheme } from './ThemeContext';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const { setTheme } = useTheme();
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('nd_user');
    return saved ? JSON.parse(saved) : null;
  });

  const loginSuccess = (authData) => {
    localStorage.setItem('nd_token', authData.token);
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

  const logout = () => {
    localStorage.removeItem('nd_token');
    localStorage.removeItem('nd_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, loginSuccess, updateUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
