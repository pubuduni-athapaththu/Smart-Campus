// src/context/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null);
  const [token,   setToken]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser  = localStorage.getItem('sc_user');
    const storedToken = localStorage.getItem('sc_token');
    if (storedUser && storedToken) {
      try { setUser(JSON.parse(storedUser)); setToken(storedToken); } catch (_) {}
    }
    setLoading(false);
  }, []);

  const login = (userData, accessToken) => {
    setUser(userData); setToken(accessToken);
    localStorage.setItem('sc_user',  JSON.stringify(userData));
    localStorage.setItem('sc_token', accessToken);
  };

  const logout = () => {
    setUser(null); setToken(null);
    localStorage.removeItem('sc_user'); localStorage.removeItem('sc_token');
  };

  const isAdmin      = user?.roles?.includes('ROLE_ADMIN')      ?? false;
  const isTechnician = user?.roles?.includes('ROLE_TECHNICIAN') ?? false;

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, isAdmin, isTechnician }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
