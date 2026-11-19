const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const ADMIN_URL = `${API_BASE_URL}/admin`;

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

const buildQueryString = (params = {}) => {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '' && value !== 'all' && value !== 'All') {
      searchParams.append(key, value);
    }
  });
  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : '';
};

/**
 * Get aggregated platform metrics.
 */
export const getAdminStats = async () => {
  const response = await fetch(`${ADMIN_URL}/dashboard/stats`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  return handleResponse(response);
};

/**
 * Get recent platform activity.
 */
export const getAdminRecentActivity = async () => {
  const response = await fetch(`${ADMIN_URL}/dashboard/recent-activity`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  return handleResponse(response);
};

/**
 * Get paginated list of users.
 */
export const getAdminUsers = async (filters = {}) => {
  const query = buildQueryString(filters);
  const response = await fetch(`${ADMIN_URL}/users${query}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  return handleResponse(response);
};

/**
 * Get detailed profile and statistics for a specific user.
 */
export const getAdminUserById = async (id) => {
  const response = await fetch(`${ADMIN_URL}/users/${id}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  return handleResponse(response);
};

/**
 * Suspend user account with mandatory reason.
 */
export const suspendUser = async (id, reason) => {
  const response = await fetch(`${ADMIN_URL}/users/${id}/suspend`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ reason }),
  });
  return handleResponse(response);
};

/**
 * Reactivate suspended user account.
 */
export const reactivateUser = async (id, reason = '') => {
  const response = await fetch(`${ADMIN_URL}/users/${id}/reactivate`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ reason }),
  });
  return handleResponse(response);
};

/**
 * Get paginated list of project listings for moderation.
 */
export const getAdminProjects = async (filters = {}) => {
  const query = buildQueryString(filters);
  const response = await fetch(`${ADMIN_URL}/projects${query}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  return handleResponse(response);
};

/**
 * Get detailed project information and moderation audit history.
 */
export const getAdminProjectById = async (id) => {
  const response = await fetch(`${ADMIN_URL}/projects/${id}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  return handleResponse(response);
};

/**
 * Approve project listing.
 */
export const approveProject = async (id, reason = '') => {
  const response = await fetch(`${ADMIN_URL}/projects/${id}/approve`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ reason }),
  });
  return handleResponse(response);
};

/**
 * Reject project listing with mandatory reason.
 */
export const rejectProject = async (id, reason) => {
  const response = await fetch(`${ADMIN_URL}/projects/${id}/reject`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ reason }),
  });
  return handleResponse(response);
};

/**
 * Remove project listing with mandatory reason.
 */
export const removeProject = async (id, reason) => {
  const response = await fetch(`${ADMIN_URL}/projects/${id}/remove`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ reason }),
  });
  return handleResponse(response);
};

/**
 * Restore rejected or removed project listing to Approved.
 */
export const restoreProject = async (id, reason = '') => {
  const response = await fetch(`${ADMIN_URL}/projects/${id}/restore`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ reason }),
  });
  return handleResponse(response);
};

/**
 * Get paginated list of university accounts with authorization filter.
 */
export const getAdminUniversities = async (filters = {}) => {
  const query = buildQueryString(filters);
  const response = await fetch(`${ADMIN_URL}/universities${query}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  return handleResponse(response);
};

/**
 * Authorize university verifier account.
 */
export const authorizeUniversity = async (id, reason = '') => {
  const response = await fetch(`${ADMIN_URL}/universities/${id}/authorize`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ reason }),
  });
  return handleResponse(response);
};

/**
 * Revoke authorization for university verifier account.
 */
export const revokeUniversityAuthorization = async (id, reason = '') => {
  const response = await fetch(`${ADMIN_URL}/universities/${id}/revoke-authorization`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ reason }),
  });
  return handleResponse(response);
};

/**
 * Get paginated platform audit logs.
 */
export const getAdminAuditLogs = async (filters = {}) => {
  const query = buildQueryString(filters);
  const response = await fetch(`${ADMIN_URL}/audit-logs${query}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  return handleResponse(response);
};
