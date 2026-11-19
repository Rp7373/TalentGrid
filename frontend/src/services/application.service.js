const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const APPLICATIONS_URL = `${API_BASE_URL}/applications`;

const handleResponse = async (response) => {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || `Request failed with status ${response.status}`);
    error.status = response.status;
    error.errors = data.errors || [];
    error.applicationId = data.applicationId;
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
 * Submit a new application for an open project (Student only)
 */
export const submitApplication = async (applicationData) => {
  const response = await fetch(APPLICATIONS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(applicationData),
  });
  return handleResponse(response);
};

/**
 * Get current student's submitted applications with counts and filters
 */
export const getMyApplications = async (filters = {}) => {
  const query = buildQueryString(filters);
  const response = await fetch(`${APPLICATIONS_URL}/my-applications${query}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  return handleResponse(response);
};

/**
 * Get detailed application by ID (Applicant or Project Owner)
 */
export const getApplicationById = async (id) => {
  const response = await fetch(`${APPLICATIONS_URL}/${id}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  return handleResponse(response);
};

/**
 * Withdraw an application (Student only, for pending or shortlisted)
 */
export const withdrawApplication = async (id) => {
  const response = await fetch(`${APPLICATIONS_URL}/${id}/withdraw`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  return handleResponse(response);
};

/**
 * Get all applications received across all projects (Business only)
 */
export const getBusinessApplications = async (filters = {}) => {
  const query = buildQueryString(filters);
  const response = await fetch(`${APPLICATIONS_URL}/business${query}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  return handleResponse(response);
};

/**
 * Get applications for a specific project listing (Business only)
 */
export const getProjectApplicants = async (projectId, filters = {}) => {
  const query = buildQueryString(filters);
  const response = await fetch(`${APPLICATIONS_URL}/project/${projectId}${query}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  return handleResponse(response);
};

/**
 * Shortlist candidate application (Business only)
 */
export const shortlistApplication = async (id, reviewNotes = '') => {
  const response = await fetch(`${APPLICATIONS_URL}/${id}/shortlist`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ reviewNotes }),
  });
  return handleResponse(response);
};

/**
 * Accept candidate application (Business only, enforces opening limits)
 */
export const acceptApplication = async (id, reviewNotes = '') => {
  const response = await fetch(`${APPLICATIONS_URL}/${id}/accept`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ reviewNotes }),
  });
  return handleResponse(response);
};

/**
 * Reject candidate application (Business only)
 */
export const rejectApplication = async (id, { reason = '', reviewNotes = '' } = {}) => {
  const response = await fetch(`${APPLICATIONS_URL}/${id}/reject`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ reason, reviewNotes }),
  });
  return handleResponse(response);
};

/**
 * Update private review notes (Business only)
 */
export const updateReviewNotes = async (id, reviewNotes) => {
  const response = await fetch(`${APPLICATIONS_URL}/${id}/notes`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ reviewNotes }),
  });
  return handleResponse(response);
};
