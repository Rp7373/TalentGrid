const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const DELIVERABLES_URL = `${API_BASE_URL}/deliverables`;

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
 * Submit initial milestone deliverable (Student only)
 */
export const submitDeliverable = async (deliverableData) => {
  const response = await fetch(DELIVERABLES_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(deliverableData),
  });
  return handleResponse(response);
};

/**
 * Get all deliverables for an engagement
 */
export const getDeliverablesByEngagement = async (engagementId) => {
  const response = await fetch(`${DELIVERABLES_URL}/engagement/${engagementId}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  return handleResponse(response);
};

/**
 * Get deliverable for a specific milestone
 */
export const getDeliverablesByMilestone = async (milestoneId) => {
  const response = await fetch(`${DELIVERABLES_URL}/milestone/${milestoneId}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  return handleResponse(response);
};

/**
 * Get deliverable by ID
 */
export const getDeliverableById = async (id) => {
  const response = await fetch(`${DELIVERABLES_URL}/${id}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  return handleResponse(response);
};

/**
 * Review deliverable (Approve or Request Revision) (Business only)
 */
export const reviewDeliverable = async (id, reviewData) => {
  const response = await fetch(`${DELIVERABLES_URL}/${id}/review`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(reviewData),
  });
  return handleResponse(response);
};

/**
 * Submit revised deliverable (Student only)
 */
export const submitRevision = async (id, revisionData) => {
  const response = await fetch(`${DELIVERABLES_URL}/${id}/revisions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(revisionData),
  });
  return handleResponse(response);
};
