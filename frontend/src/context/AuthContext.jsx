import { useState, useEffect, useCallback, useRef } from 'react';
import { AuthContext } from './auth-context-instance';
import authService from '../services/auth.service';
import { subscribeToAuthFailure } from '../services/httpClient';

export { AuthContext };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const sessionGenerationRef = useRef(0);

  /**
   * Verify session on initial app load using HttpOnly cookies.
   * If the access token is expired while a valid refresh token cookie exists,
   * apiFetch transparently refreshes and retries /auth/me before returning.
   */
  const checkAuth = useCallback(async () => {
    const requestGeneration = sessionGenerationRef.current;
    setIsLoading(true);
    setError(null);
    try {
      const data = await authService.getMe();
      if (sessionGenerationRef.current !== requestGeneration) {
        return;
      }
      if (data && data.user) {
        setUser(data.user);
      } else {
        setUser((prevUser) => (prevUser === null ? prevUser : null));
      }
    } catch {
      if (sessionGenerationRef.current !== requestGeneration) {
        return;
      }
      // Refresh failed or no active session; clear authenticated user state
      setUser((prevUser) => (prevUser === null ? prevUser : null));
    } finally {
      if (sessionGenerationRef.current === requestGeneration) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeToAuthFailure(() => {
      setUser((prevUser) => (prevUser === null ? prevUser : null));
    });
    return unsubscribe;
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
      sessionGenerationRef.current += 1;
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
    sessionGenerationRef.current += 1;
    try {
      await authService.logout();
    } catch {
      // Even if network fails, reset client-side state
    } finally {
      setUser((prevUser) => (prevUser === null ? prevUser : null));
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
