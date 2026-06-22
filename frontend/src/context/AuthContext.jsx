import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import * as authApi from '../api/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('careclock_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const { user: me } = await authApi.fetchMe();
      setUser(me);
    } catch {
      localStorage.removeItem('careclock_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (credentials) => {
    const { token, user: u } = await authApi.login(credentials);
    localStorage.setItem('careclock_token', token);
    setUser(u);
    return u;
  };

  const signup = async (data) => {
    const { token, user: u } = await authApi.signup(data);
    localStorage.setItem('careclock_token', token);
    setUser(u);
    return u;
  };

  const logout = () => {
    localStorage.removeItem('careclock_token');
    setUser(null);
  };

  const refreshUser = async () => {
    const { user: me } = await authApi.fetchMe();
    setUser(me);
    return me;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
