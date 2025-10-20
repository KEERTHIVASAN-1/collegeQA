import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('qa_user');
    return raw ? JSON.parse(raw) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('qa_token'));

  useEffect(() => {
    if (user) localStorage.setItem('qa_user', JSON.stringify(user));
    else localStorage.removeItem('qa_user');
  }, [user]);

  useEffect(() => {
    if (token) localStorage.setItem('qa_token', token);
    else localStorage.removeItem('qa_token');
  }, [token]);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    setToken(res.data.token);
    setUser(res.data.user);
  };

  const register = async (payload) => {
    await api.post('/auth/register', payload);
    // after registration, auto-login
    await login(payload.email, payload.password);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
  };

  const value = useMemo(() => ({ user, token, login, register, logout }), [user, token]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
