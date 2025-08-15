import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Set up axios defaults and basic caching headers for idempotent GETs
  axios.defaults.baseURL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
  axios.defaults.headers.common['Cache-Control'] = 'no-cache';
  axios.defaults.timeout = 10000; // 10s hard cap to avoid hanging UI

  const getAxiosMessage = (error, fallback) => {
    if (error.code === 'ECONNABORTED') return 'Server is taking too long to respond';
    if (error.message === 'Network Error') return 'Network error. Is the server running?';
    return error.response?.data?.message || error.response?.data?.errors?.[0]?.msg || fallback;
  };

  // Add token to requests if it exists; clear token on hard reload
  useEffect(() => {
    const nav = performance.getEntriesByType?.('navigation')?.[0];
    if (nav && nav.type === 'reload') {
      sessionStorage.removeItem('token');
      delete axios.defaults.headers.common['Authorization'];
    }
    const token = sessionStorage.getItem('token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
  }, []);

  // Check if user is logged in on app start
  useEffect(() => {
    const checkAuth = async () => {
      const token = sessionStorage.getItem('token');
      if (token) {
        try {
          const response = await axios.get('/auth/me');
          setUser(response.data.user);
        } catch (error) {
          console.error('Auth check failed:', error);
          sessionStorage.removeItem('token');
          delete axios.defaults.headers.common['Authorization'];
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const response = await axios.post('/auth/login', { email, password });
      const { token, user } = response.data;
      
      sessionStorage.setItem('token', token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setUser(user);
      // Restore session-scoped data
      try {
        const session = JSON.parse(localStorage.getItem('session') || '{}');
        if (session.cart) localStorage.setItem('cart', JSON.stringify(session.cart));
        if (session.deliveryAddress) localStorage.setItem('deliveryAddress', session.deliveryAddress);
      } catch {}
      
      toast.success('Login successful!');
      return { success: true };
    } catch (error) {
      const message = getAxiosMessage(error, 'Login failed');
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const register = async (userData) => {
    try {
      const response = await axios.post('/auth/register', userData);
      const { token, user } = response.data;
      
      sessionStorage.setItem('token', token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setUser(user);
      
      toast.success('Registration successful! Welcome to Pizza Delivery!');
      return { success: true };
    } catch (error) {
      console.error('Registration error:', error);
      const status = error.response?.status;
      const message = status === 409
        ? 'User already exists with this email'
        : getAxiosMessage(error, 'Registration failed');
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const logout = () => {
    // Snapshot current transient data for next login restore
    try {
      const cart = localStorage.getItem('cart');
      const deliveryAddress = localStorage.getItem('deliveryAddress');
      const session = { cart: cart ? JSON.parse(cart) : [], deliveryAddress };
      localStorage.setItem('session', JSON.stringify(session));
    } catch {}
    sessionStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
    toast.success('Logged out successfully');
  };

  const forgotPassword = async (email) => {
    try {
      await axios.post('/auth/forgot-password', { email });
      toast.success('Password reset email sent!');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to send reset email';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const resetPassword = async (token, password) => {
    try {
      await axios.post(`/auth/reset-password/${token}`, { password });
      toast.success('Password reset successful!');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Password reset failed';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const updateProfile = async (profileData) => {
    try {
      const response = await axios.put('/auth/profile', profileData);
      setUser(response.data.user);
      toast.success('Profile updated successfully!');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Profile update failed';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    forgotPassword,
    resetPassword,
    updateProfile,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin'
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}; 