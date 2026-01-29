import React, { createContext, useContext, useState, useEffect } from 'react';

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

  const login = async (credentials) => {
    // SECURITY: Authenticate via backend. Returns JWT (HttpOnly) and user metadata.
    // For demo, we simulate a successful login.
    const mockUsers = [
      { id: '1', email: 'student@edu.com', role: 'STUDENT', name: 'John Doe' },
      { id: '2', email: 'faculty@edu.com', role: 'FACULTY', name: 'Dr. Smith' },
      { id: '3', email: 'admin@edu.com', role: 'ADMIN', name: 'System Admin' },
    ];

    const foundUser = mockUsers.find(u => u.email === credentials.email);
    
    if (foundUser) {
      if (credentials.requiresOtp) {
        // Step 1: MFA initiation
        return { success: true, mfaRequired: true, userId: foundUser.id };
      }
      
      setUser(foundUser);
      // Using sessionStorage for demo, but HttpOnly cookies are preferred for JWT.
      sessionStorage.setItem('authUser', JSON.stringify(foundUser));
      return { success: true };
    }
    return { success: false, error: 'Invalid credentials' };
  };

  const verifyOtp = async (userId, otp) => {
    // SECURITY: OTP verification should happen on server.
    // OTP should have short TTL (e.g. 5 mins) and max retry attempts.
    if (otp === '123456') { // Mock OTP
      const mockUsers = [
        { id: '1', email: 'student@edu.com', role: 'STUDENT', name: 'John Doe' },
        { id: '2', email: 'faculty@edu.com', role: 'FACULTY', name: 'Dr. Smith' },
        { id: '3', email: 'admin@edu.com', role: 'ADMIN', name: 'System Admin' },
      ];
      const foundUser = mockUsers.find(u => u.id === userId);
      setUser(foundUser);
      sessionStorage.setItem('authUser', JSON.stringify(foundUser));
      return { success: true };
    }
    return { success: false, error: 'Incorrect or expired OTP' };
  };

  const logout = () => {
    setUser(null);
    sessionStorage.removeItem('authUser');
  };

  const value = {
    user,
    loading,
    login,
    logout,
    verifyOtp,
    isAuthenticated: !!user,
    role: user?.role
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
