import { apiFetch } from './httpClient';

const APPLICATIONS_PATH = '/applications';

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
 * Submit a new application for an open project (Student only)
 */
export const submitApplication = async (applicationData) => {
  return apiFetch(APPLICATIONS_PATH, {
    method: 'POST',
    body: JSON.stringify(applicationData),
  });
};

/**
 * Get current student's submitted applications with counts and filters
 */
export const getMyApplications = async (filters = {}) => {
  const query = buildQueryString(filters);
  return apiFetch(`${APPLICATIONS_PATH}/my-applications${query}`, {
    method: 'GET',
  });
};

/**
 * Get detailed application by ID (Applicant or Project Owner)
 */
export const getApplicationById = async (id) => {
  return apiFetch(`${APPLICATIONS_PATH}/${id}`, {
    method: 'GET',
  });
};

/**
 * Withdraw an application (Student only, for pending or shortlisted)
 */
export const withdrawApplication = async (id) => {
  return apiFetch(`${APPLICATIONS_PATH}/${id}/withdraw`, {
    method: 'PATCH',
  });
};

/**
 * Get all applications received across all projects (Business only)
 */
export const getBusinessApplications = async (filters = {}) => {
  const query = buildQueryString(filters);
  return apiFetch(`${APPLICATIONS_PATH}/business${query}`, {
    method: 'GET',
  });
};

/**
 * Get applications for a specific project listing (Business only)
 */
export const getProjectApplicants = async (projectId, filters = {}) => {
  const query = buildQueryString(filters);
  return apiFetch(`${APPLICATIONS_PATH}/project/${projectId}${query}`, {
    method: 'GET',
  });
};

/**
 * Shortlist candidate application (Business only)
 */
export const shortlistApplication = async (id, reviewNotes = '') => {
  return apiFetch(`${APPLICATIONS_PATH}/${id}/shortlist`, {
    method: 'PATCH',
    body: JSON.stringify({ reviewNotes }),
  });
};

/**
 * Accept candidate application (Business only, enforces opening limits)
 */
export const acceptApplication = async (id, reviewNotes = '') => {
  return apiFetch(`${APPLICATIONS_PATH}/${id}/accept`, {
    method: 'PATCH',
    body: JSON.stringify({ reviewNotes }),
  });
};

/**
 * Reject candidate application (Business only)
 */
export const rejectApplication = async (id, { reason = '', reviewNotes = '' } = {}) => {
  return apiFetch(`${APPLICATIONS_PATH}/${id}/reject`, {
    method: 'PATCH',
    body: JSON.stringify({ reason, reviewNotes }),
  });
};

/**
 * Update private review notes (Business only)
 */
export const updateReviewNotes = async (id, reviewNotes) => {
  return apiFetch(`${APPLICATIONS_PATH}/${id}/notes`, {
    method: 'PATCH',
    body: JSON.stringify({ reviewNotes }),
  });
};
