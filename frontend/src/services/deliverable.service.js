import { apiFetch } from './httpClient';

const DELIVERABLES_PATH = '/deliverables';

/**
 * Submit initial milestone deliverable (Student only)
 */
export const submitDeliverable = async (deliverableData) => {
  return apiFetch(DELIVERABLES_PATH, {
    method: 'POST',
    body: JSON.stringify(deliverableData),
  });
};

/**
 * Get all deliverables for an engagement
 */
export const getDeliverablesByEngagement = async (engagementId) => {
  return apiFetch(`${DELIVERABLES_PATH}/engagement/${engagementId}`, {
    method: 'GET',
  });
};

/**
 * Get deliverable for a specific milestone
 */
export const getDeliverablesByMilestone = async (milestoneId) => {
  return apiFetch(`${DELIVERABLES_PATH}/milestone/${milestoneId}`, {
    method: 'GET',
  });
};

/**
 * Get deliverable by ID
 */
export const getDeliverableById = async (id) => {
  return apiFetch(`${DELIVERABLES_PATH}/${id}`, {
    method: 'GET',
  });
};

/**
 * Review deliverable (Approve or Request Revision) (Business only)
 */
export const reviewDeliverable = async (id, reviewData) => {
  return apiFetch(`${DELIVERABLES_PATH}/${id}/review`, {
    method: 'PATCH',
    body: JSON.stringify(reviewData),
  });
};

/**
 * Submit revised deliverable (Student only)
 */
export const submitRevision = async (id, revisionData) => {
  return apiFetch(`${DELIVERABLES_PATH}/${id}/revisions`, {
    method: 'POST',
    body: JSON.stringify(revisionData),
  });
};
