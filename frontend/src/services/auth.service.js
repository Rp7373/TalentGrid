const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const AUTH_URL = `${API_BASE_URL}/auth`;

/**
 * Handle API responses with proper error parsing.
 */
const handleResponse = async (response) => {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || `Request failed with status ${response.status}`);
    error.status = response.status;
    error.errors = data.errors || [];
    throw error;
  }

  return data;
};

/**
 * Register a student account.
 */
export const registerStudent = async (studentData) => {
  const response = await fetch(`${AUTH_URL}/register/student`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include', // Send and receive HttpOnly cookies
    body: JSON.stringify(studentData),
  });

  return handleResponse(response);
};

/**
 * Register a business account.
 */
export const registerBusiness = async (businessData) => {
  const response = await fetch(`${AUTH_URL}/register/business`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(businessData),
  });

  return handleResponse(response);
};

/**
 * Register a university verifier account.
 */
export const registerUniversity = async (universityData) => {
  const response = await fetch(`${AUTH_URL}/register/university`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(universityData),
  });

  return handleResponse(response);
};

/**
 * Log in to an existing account.
 */
export const login = async (credentials) => {
  const response = await fetch(`${AUTH_URL}/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(credentials),
  });

  return handleResponse(response);
};

/**
 * Fetch current authenticated user session.
 */
export const getMe = async () => {
  const response = await fetch(`${AUTH_URL}/me`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
  });

  return handleResponse(response);
};

/**
 * Sign out and clear authentication cookies.
 */
export const logout = async () => {
  const response = await fetch(`${AUTH_URL}/logout`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
  });

  return handleResponse(response);
};

export default {
  registerStudent,
  registerBusiness,
  registerUniversity,
  login,
  getMe,
  logout,
};
