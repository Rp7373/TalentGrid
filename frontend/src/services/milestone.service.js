import { apiFetch } from './httpClient';

const MILESTONES_PATH = '/milestones';

/**
 * Create a new milestone (Business only)
 */
export const createMilestone = async (milestoneData) => {
  return apiFetch(MILESTONES_PATH, {
    method: 'POST',
    body: JSON.stringify(milestoneData),
  });
};

/**
 * Get all milestones for an engagement
 */
export const getMilestonesByEngagement = async (engagementId) => {
  return apiFetch(`${MILESTONES_PATH}/engagement/${engagementId}`, {
    method: 'GET',
  });
};

/**
 * Get milestone by ID
 */
export const getMilestoneById = async (id) => {
  return apiFetch(`${MILESTONES_PATH}/${id}`, {
    method: 'GET',
  });
};

/**
 * Update milestone details (Business only)
 */
export const updateMilestone = async (id, milestoneData) => {
  return apiFetch(`${MILESTONES_PATH}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(milestoneData),
  });
};

/**
 * Update milestone status (e.g. In Progress, Approved, Revision Requested)
 */
export const updateMilestoneStatus = async (id, status) => {
  return apiFetch(`${MILESTONES_PATH}/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
};
