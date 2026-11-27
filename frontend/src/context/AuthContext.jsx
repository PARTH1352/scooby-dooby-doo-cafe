import { createContext, useContext, useEffect, useState } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('scooby_token');
    if (!token) {
      setLoading(false);
      return;
    }

    authAPI
      .me()
      .then((res) => {
        setUser(res.data.user);
      })
      .catch(() => {
        localStorage.removeItem('scooby_token');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const saveSession = (token, userData) => {
    localStorage.setItem('scooby_token', token);
    setUser(userData);
  };

  const register = async (formData) => {
    const res = await authAPI.register(formData);
    saveSession(res.data.token, res.data.user);
    return res.data;
  };

  const login = async (credentials) => {
    const res = await authAPI.login(credentials);
    saveSession(res.data.token, res.data.user);
    return res.data;
  };

  const adminLogin = async (credentials) => {
    const res = await authAPI.adminLogin(credentials);
    saveSession(res.data.token, res.data.user);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('scooby_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        register,
        login,
        adminLogin,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
