import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import api from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  sendOtp: (mobile: string, purpose?: string) => Promise<{ success: boolean; message: string; test_otp?: string }>;
  verifyOtp: (mobile: string, otp: string) => Promise<{ success: boolean; is_registered: boolean; message: string; user?: User }>;
  register: (payload: any) => Promise<{ success: boolean; message: string; user?: User }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,
  sendOtp: async () => ({ success: false, message: '' }),
  verifyOtp: async () => ({ success: false, is_registered: false, message: '' }),
  register: async () => ({ success: false, message: '' }),
  logout: async () => {},
  refreshUser: async () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('mk_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem('mk_token');
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshUser = async () => {
    if (!localStorage.getItem('mk_token')) {
      setIsLoading(false);
      return;
    }
    try {
      const res = await api.get('/auth/me');
      if (res.data.success && res.data.data.user) {
        setUser(res.data.data.user);
        localStorage.setItem('mk_user', JSON.stringify(res.data.data.user));
      }
    } catch (err) {
      console.warn('Failed to refresh user profile:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const sendOtp = async (mobile: string, purpose = 'login') => {
    const res = await api.post('/auth/send-otp', { mobile, purpose });
    return {
      success: res.data.success,
      message: res.data.message,
      test_otp: res.data.data?.test_otp,
    };
  };

  const verifyOtp = async (mobile: string, otp: string) => {
    const res = await api.post('/auth/verify-otp', { mobile, otp });
    if (res.data.success && res.data.is_registered && res.data.data) {
      const newToken = res.data.data.token;
      const loggedUser = res.data.data.user;
      setToken(newToken);
      setUser(loggedUser);
      localStorage.setItem('mk_token', newToken);
      localStorage.setItem('mk_user', JSON.stringify(loggedUser));
    }
    return {
      success: res.data.success,
      is_registered: !!res.data.is_registered,
      message: res.data.message,
      user: res.data.data?.user,
    };
  };

  const register = async (payload: any) => {
    const isFormData = payload instanceof FormData;
    const res = await api.post('/auth/register', payload, isFormData ? {
      headers: { 'Content-Type': 'multipart/form-data' }
    } : undefined);
    if (res.data.success && res.data.data) {
      const newToken = res.data.data.token;
      const newUser = res.data.data.user;
      setToken(newToken);
      setUser(newUser);
      localStorage.setItem('mk_token', newToken);
      localStorage.setItem('mk_user', JSON.stringify(newUser));
    }
    return {
      success: res.data.success,
      message: res.data.message,
      user: res.data.data?.user,
    };
  };

  const logout = async () => {
    try {
      if (token) {
        await api.post('/auth/logout');
      }
    } catch (err) {
      // Continue client cleanup even if network fails
    } finally {
      setToken(null);
      setUser(null);
      localStorage.removeItem('mk_token');
      localStorage.removeItem('mk_user');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !!user,
        isLoading,
        sendOtp,
        verifyOtp,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
