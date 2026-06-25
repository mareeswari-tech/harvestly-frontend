import React, { createContext, useContext, useState, useCallback } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('harvestly_user');
    return stored ? JSON.parse(stored) : null;
  });

  const login = useCallback(async (email, password) => {
    const { data } = await authService.login({ email, password });
    localStorage.setItem('harvestly_token', data.token);
    localStorage.setItem('harvestly_user', JSON.stringify({ email: data.email, role: data.role }));
    setUser({ email: data.email, role: data.role });
    return data;
  }, []);

  const signup = useCallback(async (name, email, password) => {
    const { data } = await authService.signup({ name, email, password });
    localStorage.setItem('harvestly_token', data.token);
    localStorage.setItem('harvestly_user', JSON.stringify({ email: data.email, role: data.role }));
    setUser({ email: data.email, role: data.role });
    return data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('harvestly_token');
    localStorage.removeItem('harvestly_user');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, isAdmin: user?.role === 'ADMIN' }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
