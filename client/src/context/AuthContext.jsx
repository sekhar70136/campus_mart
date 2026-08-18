import { createContext, useState, useEffect, useContext } from 'react';
import authService from '../services/authService.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Authenticate user session on mount/refresh
  useEffect(() => {
    const initializeAuth = async () => {
      // Attempt to restore session using HttpOnly cookie (preferred) or stored token
      setLoading(true);
      try {
        const response = await authService.getMe();
        if (response && response.success) {
          setUser(response.user);
        } else {
          // If server didn't return a session, clear any stale token
          localStorage.removeItem('token');
        }
      } catch (err) {
        // If unauthorized or any error, clear local token and continue
        console.error('[Auth Context] Session restoration failed:', err?.response?.data?.message || err.message);
        localStorage.removeItem('token');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  // Listen for global auth logout events (e.g., 401 from API interceptor)
  useEffect(() => {
    const handleAuthLogout = () => {
      setUser(null);
      setError(null);
    };

    window.addEventListener('auth:logout', handleAuthLogout);
    return () => window.removeEventListener('auth:logout', handleAuthLogout);
  }, []);

  const login = async (credentials) => {
    setLoading(true);
    setError(null);
    try {
      const response = await authService.login(credentials);
      if (response && response.success) {
        setUser(response.user);
        if (response.token) {
          localStorage.setItem('token', response.token);
        }
        return response;
      }
      const message = response?.message || 'Login failed. Please verify credentials.';
      setError(message);
      throw new Error(message);
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || 'Login failed. Please try again.';
      setError(errMsg);
      throw new Error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await authService.register(userData);
      if (response && response.success) {
        if (response.token) {
          localStorage.setItem('token', response.token);
        }
        return response;
      }
      const message = response?.message || 'Registration failed. Please verify entered values.';
      setError(message);
      throw new Error(message);
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || 'Registration failed. Please try again.';
      setError(errMsg);
      throw new Error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await authService.logout();
    } catch (err) {
      console.error('[Auth Context] Logout error:', err.message);
    } finally {
      setUser(null);
      setLoading(false);
    }
  };

  const updateUserLocal = (updatedUser) => {
    setUser(updatedUser);
  };

  const value = {
    user,
    loading,
    error,
    login,
    register,
    logout,
    updateUserLocal,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
