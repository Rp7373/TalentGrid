import { apiFetch } from './httpClient';

const ENGAGEMENTS_PATH = '/engagements';

const buildQueryString = (params = {}) => {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '' && value !== 'All') {
      searchParams.append(key, value);
    }
  });
  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : '';
};

/**
 * Get all engagements for the authenticated user (student or business)
 */
export const getEngagements = async (filters = {}) => {
  const query = buildQueryString(filters);
  return apiFetch(`${ENGAGEMENTS_PATH}${query}`, {
    method: 'GET',
  });
};

/**
 * Get detailed engagement workspace by ID
 */
export const getEngagementById = async (id) => {
  return apiFetch(`${ENGAGEMENTS_PATH}/${id}`, {
    method: 'GET',
  });
};

/**
 * Update engagement status (e.g. Active, Completed, On Hold, Cancelled)
 */
export const updateEngagementStatus = async (id, statusData) => {
  return apiFetch(`${ENGAGEMENTS_PATH}/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify(statusData),
  });
};
