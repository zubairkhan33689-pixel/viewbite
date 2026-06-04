'use client';
import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '@/lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const stored = localStorage.getItem('viewbite_user');
        const token = localStorage.getItem('viewbite_token');
        if (stored && token) {
          setUser(JSON.parse(stored));
          // Validate token with server
          const { data } = await authAPI.getMe();
          setUser(data.user);
          localStorage.setItem('viewbite_user', JSON.stringify(data.user));
        }
      } catch {
        localStorage.removeItem('viewbite_token');
        localStorage.removeItem('viewbite_user');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    initAuth();
  }, []);

  const login = async (credentials) => {
    const { data } = await authAPI.login(credentials);
    setUser(data.user);
    localStorage.setItem('viewbite_token', data.token);
    localStorage.setItem('viewbite_user', JSON.stringify(data.user));
    return data;
  };

  const register = async (userData) => {
    const { data } = await authAPI.register(userData);
    setUser(data.user);
    localStorage.setItem('viewbite_token', data.token);
    localStorage.setItem('viewbite_user', JSON.stringify(data.user));
    return data;
  };

  const logout = async () => {
    try { await authAPI.logout(); } catch {}
    setUser(null);
    localStorage.removeItem('viewbite_token');
    localStorage.removeItem('viewbite_user');
    window.location.href = '/';
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('viewbite_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
