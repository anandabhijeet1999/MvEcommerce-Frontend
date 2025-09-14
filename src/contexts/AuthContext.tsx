'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, api } from '@/lib/api';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginWith2FA: (email: string, token: string) => Promise<void>;
  register: (userData: any) => Promise<void>;
  logout: () => void;
  setup2FA: () => Promise<any>;
  verify2FA: (token: string) => Promise<boolean>;
  sendOTP: (phone: string) => Promise<string>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        const userData = await api.getProfile();
        setUser(userData);
      }
    } catch (error) {
      localStorage.removeItem('token');
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    const response = await api.login(email, password) as any;
    localStorage.setItem('token', response.access_token);
    setUser(response.user);
  };

  const loginWith2FA = async (email: string, token: string) => {
    const response = await api.loginWith2FA(email, token) as any;
    localStorage.setItem('token', response.access_token);
    setUser(response.user);
  };

  const register = async (userData: any) => {
    await api.register(userData);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  const setup2FA = async () => {
    return await api.setup2FA();
  };

  const verify2FA = async (token: string) => {
    const response = await api.verify2FA(token);
    await checkAuth(); // Refresh user data
    return response.verified;
  };

  const sendOTP = async (phone: string) => {
    const response = await api.sendOTP(phone);
    return response.otp; // In production, don't return OTP
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        loginWith2FA,
        register,
        logout,
        setup2FA,
        verify2FA,
        sendOTP,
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
