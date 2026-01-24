import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authApi } from './api';
import type { Admin } from './api';

interface AuthContextType {
  admin: Admin | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function getStoredAdmin(): Admin | null {
  try {
    const stored = localStorage.getItem('admin_data');
    if (!stored) return null;
    return JSON.parse(stored);
  } catch {
    localStorage.removeItem('admin_data');
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<Admin | null>(() => getStoredAdmin());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      setIsLoading(false);
      return;
    }

    authApi
      .getMe()
      .then((data) => {
        setAdmin(data);
        localStorage.setItem('admin_data', JSON.stringify(data));
      })
      .catch(() => {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('admin_data');
        setAdmin(null);
      })
      .finally(() => setIsLoading(false));
  }, []);

  const login = async (email: string, password: string) => {
    const response = await authApi.login({ email, password });
    const { access_token, token_type } = response;

    localStorage.setItem('auth_token', access_token);
    const me = await authApi.getMe();
    localStorage.setItem('admin_data', JSON.stringify(me));
    setAdmin(me);
  };

  const register = async (name: string, email: string, password: string) => {
    await authApi.register({ name, email, password });
  };

  const logout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('admin_data');
    setAdmin(null);
  };

  return (
    <AuthContext.Provider
      value={{ admin, isLoading, isAuthenticated: !!admin, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
