import { createContext, useContext, useEffect, useState } from 'react';
import { authApi, getToken, setToken } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const bootSession = async () => {
      if (!getToken()) {
        setAuthLoading(false);
        return;
      }
      try {
        const profile = await authApi.me();
        setUser(profile);
      } catch {
        setToken(null);
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    };
    bootSession();
  }, []);

  const signup = async (username, email, password, address, phone) => {
    const payload = await authApi.signup({
      username,
      email,
      password,
      address,
      phone,
      latitude: 12.9784,
      longitude: 77.6408,
    });
    setToken(payload.token);
    setUser(payload.user);
    return payload.user;
  };

  const login = async (email, password) => {
    const payload = await authApi.login(email, password);
    setToken(payload.token);
    setUser(payload.user);
    return payload.user;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
  };

  const updateProfile = (updatedFields) => {
    setUser(prev => prev ? { ...prev, ...updatedFields } : prev);
  };

  const roleHome = (role = user?.role) => {
    if (role === 'admin') return '/admin';
    if (role === 'vendor') return '/vendor';
    if (role === 'driver') return '/driver';
    return '/menu';
  };

  return (
    <AuthContext.Provider value={{ user, authLoading, signup, login, logout, updateProfile, roleHome }}>
      {children}
    </AuthContext.Provider>
  );
};
