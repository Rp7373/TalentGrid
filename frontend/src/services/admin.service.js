import { apiFetch } from './httpClient';

const ADMIN_PATH = '/admin';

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
  return apiFetch(`${ADMIN_PATH}/dashboard/stats`, {
    method: 'GET',
  });
};

/**
 * Get recent platform activity.
 */
export const getAdminRecentActivity = async () => {
  return apiFetch(`${ADMIN_PATH}/dashboard/recent-activity`, {
    method: 'GET',
  });
};

/**
 * Get paginated list of users.
 */
export const getAdminUsers = async (filters = {}) => {
  const query = buildQueryString(filters);
  return apiFetch(`${ADMIN_PATH}/users${query}`, {
    method: 'GET',
  });
};

/**
 * Get detailed profile and statistics for a specific user.
 */
export const getAdminUserById = async (id) => {
  return apiFetch(`${ADMIN_PATH}/users/${id}`, {
    method: 'GET',
  });
};

/**
 * Suspend user account with mandatory reason.
 */
export const suspendUser = async (id, reason) => {
  return apiFetch(`${ADMIN_PATH}/users/${id}/suspend`, {
    method: 'PATCH',
    body: JSON.stringify({ reason }),
  });
};

/**
 * Reactivate suspended user account.
 */
export const reactivateUser = async (id, reason = '') => {
  return apiFetch(`${ADMIN_PATH}/users/${id}/reactivate`, {
    method: 'PATCH',
    body: JSON.stringify({ reason }),
  });
};

/**
 * Get paginated list of project listings for moderation.
 */
export const getAdminProjects = async (filters = {}) => {
  const query = buildQueryString(filters);
  return apiFetch(`${ADMIN_PATH}/projects${query}`, {
    method: 'GET',
  });
};

/**
 * Get detailed project information and moderation audit history.
 */
export const getAdminProjectById = async (id) => {
  return apiFetch(`${ADMIN_PATH}/projects/${id}`, {
    method: 'GET',
  });
};

/**
 * Approve project listing.
 */
export const approveProject = async (id, reason = '') => {
  return apiFetch(`${ADMIN_PATH}/projects/${id}/approve`, {
    method: 'PATCH',
    body: JSON.stringify({ reason }),
  });
};

/**
 * Reject project listing with mandatory reason.
 */
export const rejectProject = async (id, reason) => {
  return apiFetch(`${ADMIN_PATH}/projects/${id}/reject`, {
    method: 'PATCH',
    body: JSON.stringify({ reason }),
  });
};

/**
 * Remove project listing with mandatory reason.
 */
export const removeProject = async (id, reason) => {
  return apiFetch(`${ADMIN_PATH}/projects/${id}/remove`, {
    method: 'PATCH',
    body: JSON.stringify({ reason }),
  });
};

/**
 * Restore rejected or removed project listing to Approved.
 */
export const restoreProject = async (id, reason = '') => {
  return apiFetch(`${ADMIN_PATH}/projects/${id}/restore`, {
    method: 'PATCH',
    body: JSON.stringify({ reason }),
  });
};

/**
 * Get paginated list of university accounts with authorization filter.
 */
export const getAdminUniversities = async (filters = {}) => {
  const query = buildQueryString(filters);
  return apiFetch(`${ADMIN_PATH}/universities${query}`, {
    method: 'GET',
  });
};

/**
 * Authorize university verifier account.
 */
export const authorizeUniversity = async (id, reason = '') => {
  return apiFetch(`${ADMIN_PATH}/universities/${id}/authorize`, {
    method: 'PATCH',
    body: JSON.stringify({ reason }),
  });
};

/**
 * Revoke authorization for university verifier account.
 */
export const revokeUniversityAuthorization = async (id, reason = '') => {
  return apiFetch(`${ADMIN_PATH}/universities/${id}/revoke-authorization`, {
    method: 'PATCH',
    body: JSON.stringify({ reason }),
  });
};

/**
 * Get paginated platform audit logs.
 */
export const getAdminAuditLogs = async (filters = {}) => {
  const query = buildQueryString(filters);
  return apiFetch(`${ADMIN_PATH}/audit-logs${query}`, {
    method: 'GET',
  });
};
