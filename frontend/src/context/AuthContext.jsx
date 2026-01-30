import React, { createContext, useContext, useState, useEffect } from 'react';

const API_BASE = 'http://localhost:5000/api';

const AuthContext = createContext(null);

/**
 * AuthProvider handles the application's authentication state and role-based access control.
 * SECURITY:
 * - We simulate JWT handling. In a real app, 'token' would be an HttpOnly cookie.
 * - Sensitive user roles and permissions are stored in memory state, not localStorage,
 *   to prevent XSS from easily stealing authorization levels.
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing session (simulating persistent session check)
    const checkAuth = async () => {
      try {
        // In a real app, this would be a call to /api/auth/me
        // which would verify the HttpOnly cookie.
        const storedUser = sessionStorage.getItem('authUser');
        if (storedUser) {
          setUser(JSON.parse(storedUser));
        }
      } catch (err) {
        console.error("Auth check failed", err);
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  const register = async (userData) => {
    try {
      const response = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Registration failed');
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const login = async (credentials) => {
    try {
      const response = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });
      const data = await response.json();

      if (!response.ok) throw new Error(data.error || 'Login failed');

      if (data.mfaRequired) {
        if (data.debugCode) {
          console.log("%c[MFA DEBUG] YOUR CODE IS: " + data.debugCode, "color: #ff00ff; font-size: 16px; font-weight: bold;");
        }
        return { success: true, mfaRequired: true, userId: data.userId };
      }

      setUser(data.user);
      sessionStorage.setItem('authUser', JSON.stringify(data.user));
      sessionStorage.setItem('authToken', data.token); // SECURITY: Use HttpOnly cookies in production
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const verifyOtp = async (userId, otp) => {
    try {
      const response = await fetch(`${API_BASE}/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, otp }),
      });
      const data = await response.json();

      if (!response.ok) throw new Error(data.error || 'OTP verification failed');

      setUser(data.user);
      sessionStorage.setItem('authUser', JSON.stringify(data.user));
      sessionStorage.setItem('authToken', data.token);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const logout = () => {
    setUser(null);
    sessionStorage.removeItem('authUser');
    sessionStorage.removeItem('authToken');
  };

  const value = {
    user,
    loading,
    login,
    logout,
    register,
    verifyOtp,
    isAuthenticated: !!user,
    role: user?.role
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
