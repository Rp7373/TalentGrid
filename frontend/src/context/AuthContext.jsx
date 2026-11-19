import { useState, useEffect, useCallback } from 'react';
import { AuthContext } from './auth-context-instance';
import authService from '../services/auth.service';

export { AuthContext };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  /**
   * Verify session on initial app load using HttpOnly cookies.
   */
  const checkAuth = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await authService.getMe();
      if (data && data.user) {
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch {
      // If 401 or unauthenticated, user is simply not logged in
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  /**
   * Sign in with email and password.
   */
  const login = async (credentials) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await authService.login(credentials);
      setUser(data.user);
      return data.user;
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Register a student account.
   */
  const registerStudent = async (studentData) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await authService.registerStudent(studentData);
      return data;
    } catch (err) {
      setError(err.message || 'Registration failed.');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Register a business account.
   */
  const registerBusiness = async (businessData) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await authService.registerBusiness(businessData);
      return data;
    } catch (err) {
      setError(err.message || 'Registration failed.');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Register a university verifier account.
   */
  const registerUniversity = async (universityData) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await authService.registerUniversity(universityData);
      return data;
    } catch (err) {
      setError(err.message || 'Registration failed.');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Sign out and clear session.
   */
  const logout = async () => {
    try {
      await authService.logout();
    } catch {
      // Even if network fails, reset client-side state
    } finally {
      setUser(null);
    }
  };

  const value = {
    user,
    isAuthenticated: !!user,
    isLoading,
    error,
    login,
    logout,
    registerStudent,
    registerBusiness,
    registerUniversity,
    checkAuth,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthContext;
