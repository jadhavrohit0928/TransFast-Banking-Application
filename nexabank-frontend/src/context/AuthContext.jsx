import { createContext, useContext, useState, useEffect } from 'react';
import { login as loginApi, register as registerApi } from '../api/authApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token    = localStorage.getItem('nexabank_token');
    const userData = localStorage.getItem('nexabank_user');
    if (token && userData) {
      try { setUser(JSON.parse(userData)); } catch { /* ignore */ }
    }
    setLoading(false);
  }, []);

  const login = async (credentials) => {
    const { data } = await loginApi(credentials);
    const userData = data.data || data;
    localStorage.setItem('nexabank_token', userData.token);
    localStorage.setItem('nexabank_user', JSON.stringify(userData));
    setUser(userData);
    return userData;
  };

  const register = async (formData) => {
    const { data } = await registerApi(formData);
    const userData = data.data || data;
    localStorage.setItem('nexabank_token', userData.token);
    localStorage.setItem('nexabank_user', JSON.stringify(userData));
    setUser(userData);
    return userData;
  };

  const logout = () => {
    localStorage.removeItem('nexabank_token');
    localStorage.removeItem('nexabank_user');
    setUser(null);
  };

  const value = { user, loading, login, register, logout, isAuthenticated: !!user };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
