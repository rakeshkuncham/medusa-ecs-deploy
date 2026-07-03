import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authAPI } from '../api/client';
import toast from 'react-hot-toast';

interface Operator {
  id: string;
  email: string;
  full_name: string;
  role: string;
}

interface AuthContextType {
  operator: Operator | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, fullName: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [operator, setOperator] = useState<Operator | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem('dvany_operator_token');
    const savedOperator = localStorage.getItem('dvany_operator');
    if (savedToken && savedOperator) {
      setToken(savedToken);
      setOperator(JSON.parse(savedOperator));
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const { data } = await authAPI.login({ email, password });
      setToken(data.access_token);
      setOperator({
        id: data.user_id || 'unknown',
        email,
        full_name: data.full_name || email,
        role: 'operator',
      });
      localStorage.setItem('dvany_operator_token', data.access_token);
      localStorage.setItem('dvany_operator', JSON.stringify({
        id: data.user_id || 'unknown',
        email,
        full_name: data.full_name || email,
        role: 'operator',
      }));
      toast.success('Welcome back!');
    } catch (error: any) {
      const msg = error.response?.data?.detail || 'Login failed';
      toast.error(msg);
      throw error;
    }
  };

  const register = async (email: string, password: string, fullName: string) => {
    try {
      await authAPI.register({ email, password, full_name: fullName });
      toast.success('Account created! Please log in.');
    } catch (error: any) {
      const msg = error.response?.data?.detail || 'Registration failed';
      toast.error(msg);
      throw error;
    }
  };

  const logout = () => {
    setToken(null);
    setOperator(null);
    localStorage.removeItem('dvany_operator_token');
    localStorage.removeItem('dvany_operator');
    toast.success('Logged out');
  };

  return (
    <AuthContext.Provider
      value={{
        operator,
        token,
        isLoading,
        isAuthenticated: !!token && !!operator,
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