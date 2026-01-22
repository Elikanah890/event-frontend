import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authApi, Admin } from './api';

interface AuthContextType {
  admin: Admin | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      authApi.getMe()
        .then((data) => {
          setAdmin(data);
        })
        .catch(() => {
          localStorage.removeItem('auth_token');
          localStorage.removeItem('admin_data');
        })
        .finally(() => {
          setIsLoading(false);
        });
    } else {
      setIsLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    const response = await authApi.login({ email, password });
    const { access_token, admin: adminData } = response;
    localStorage.setItem('auth_token', access_token);
    localStorage.setItem('admin_data', JSON.stringify(adminData));
    setAdmin(adminData);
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
      value={{
        admin,
        isLoading,
        isAuthenticated: !!admin,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
