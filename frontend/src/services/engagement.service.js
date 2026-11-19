const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const ENGAGEMENTS_URL = `${API_BASE_URL}/engagements`;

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
  const response = await fetch(`${ENGAGEMENTS_URL}${query}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  return handleResponse(response);
};

/**
 * Get detailed engagement workspace by ID
 */
export const getEngagementById = async (id) => {
  const response = await fetch(`${ENGAGEMENTS_URL}/${id}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  return handleResponse(response);
};

/**
 * Update engagement status (e.g. Active, Completed, On Hold, Cancelled)
 */
export const updateEngagementStatus = async (id, statusData) => {
  const response = await fetch(`${ENGAGEMENTS_URL}/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(statusData),
  });
  return handleResponse(response);
};
