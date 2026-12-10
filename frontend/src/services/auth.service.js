import { apiFetch, refreshAccessToken } from './httpClient';

const AUTH_PATH = '/auth';

/**
 * Register a student account.
 */
export const registerStudent = async (studentData) => {
  return apiFetch(`${AUTH_PATH}/register/student`, {
    method: 'POST',
    body: JSON.stringify(studentData),
  });
};

/**
 * Register a business account.
 */
export const registerBusiness = async (businessData) => {
  return apiFetch(`${AUTH_PATH}/register/business`, {
    method: 'POST',
    body: JSON.stringify(businessData),
  });
};

/**
 * Register a university verifier account.
 */
export const registerUniversity = async (universityData) => {
  return apiFetch(`${AUTH_PATH}/register/university`, {
    method: 'POST',
    body: JSON.stringify(universityData),
  });
};

/**
 * Log in to an existing account.
 */
export const login = async (credentials) => {
  return apiFetch(`${AUTH_PATH}/login`, {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
};

/**
 * Fetch current authenticated user session.
 */
export const getMe = async () => {
  return apiFetch(`${AUTH_PATH}/me`, {
    method: 'GET',
  });
};

/**
 * Refresh access and refresh token pair via HttpOnly refresh cookie.
 */
export const refreshToken = async () => {
  return refreshAccessToken();
};

/**
 * Sign out and clear authentication cookies.
 */
export const logout = async () => {
  return apiFetch(`${AUTH_PATH}/logout`, {
    method: 'POST',
  });
};

export default {
  registerStudent,
  registerBusiness,
  registerUniversity,
  login,
  getMe,
  refreshToken,
  logout,
};
