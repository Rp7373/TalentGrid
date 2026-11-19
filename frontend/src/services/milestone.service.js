const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const MILESTONES_URL = `${API_BASE_URL}/milestones`;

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
 * Create a new milestone (Business only)
 */
export const createMilestone = async (milestoneData) => {
  const response = await fetch(MILESTONES_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(milestoneData),
  });
  return handleResponse(response);
};

/**
 * Get all milestones for an engagement
 */
export const getMilestonesByEngagement = async (engagementId) => {
  const response = await fetch(`${MILESTONES_URL}/engagement/${engagementId}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  return handleResponse(response);
};

/**
 * Get milestone by ID
 */
export const getMilestoneById = async (id) => {
  const response = await fetch(`${MILESTONES_URL}/${id}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  return handleResponse(response);
};

/**
 * Update milestone details (Business only)
 */
export const updateMilestone = async (id, milestoneData) => {
  const response = await fetch(`${MILESTONES_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(milestoneData),
  });
  return handleResponse(response);
};

/**
 * Update milestone status (e.g. In Progress, Approved, Revision Requested)
 */
export const updateMilestoneStatus = async (id, status) => {
  const response = await fetch(`${MILESTONES_URL}/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ status }),
  });
  return handleResponse(response);
};
