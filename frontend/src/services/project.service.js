const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const PROJECTS_URL = `${API_BASE_URL}/projects`;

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
 * Build URL search string from object
 */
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
 * Browse & Discover Open Marketplace Projects
 */
export const getMarketplaceProjects = async (filters = {}) => {
  const query = buildQueryString(filters);
  const response = await fetch(`${PROJECTS_URL}${query}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  return handleResponse(response);
};

/**
 * Get distinct categories with active counts
 */
export const getProjectCategories = async () => {
  const response = await fetch(`${PROJECTS_URL}/categories`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  return handleResponse(response);
};

/**
 * Get distinct skills
 */
export const getProjectSkills = async () => {
  const response = await fetch(`${PROJECTS_URL}/skills`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  return handleResponse(response);
};

/**
 * Get recommended projects for logged in student
 */
export const getRecommendedProjects = async () => {
  const response = await fetch(`${PROJECTS_URL}/recommendations`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  return handleResponse(response);
};

/**
 * Get project details by ID
 */
export const getProjectById = async (id) => {
  const response = await fetch(`${PROJECTS_URL}/${id}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  return handleResponse(response);
};

/**
 * Get business user's own projects
 */
export const getMyProjects = async (params = {}) => {
  const query = buildQueryString(params);
  const response = await fetch(`${PROJECTS_URL}/my-projects${query}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  return handleResponse(response);
};

/**
 * Create a new project (draft or open)
 */
export const createProject = async (projectData) => {
  const response = await fetch(`${PROJECTS_URL}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(projectData),
  });
  return handleResponse(response);
};

/**
 * Update an existing project
 */
export const updateProject = async (id, projectData) => {
  const response = await fetch(`${PROJECTS_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(projectData),
  });
  return handleResponse(response);
};

/**
 * Publish a draft project to Open
 */
export const publishProject = async (id) => {
  const response = await fetch(`${PROJECTS_URL}/${id}/publish`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  return handleResponse(response);
};

/**
 * Revert open project to Draft
 */
export const unpublishProject = async (id) => {
  const response = await fetch(`${PROJECTS_URL}/${id}/unpublish`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  return handleResponse(response);
};

/**
 * Close a project
 */
export const closeProject = async (id) => {
  const response = await fetch(`${PROJECTS_URL}/${id}/close`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  return handleResponse(response);
};

/**
 * Cancel a project with reason
 */
export const cancelProject = async (id, reason = '') => {
  const response = await fetch(`${PROJECTS_URL}/${id}/cancel`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ reason }),
  });
  return handleResponse(response);
};

const projectService = {
  getMarketplaceProjects,
  getProjectCategories,
  getProjectSkills,
  getRecommendedProjects,
  getProjectById,
  getMyProjects,
  createProject,
  updateProject,
  publishProject,
  unpublishProject,
  closeProject,
  cancelProject,
};

export default projectService;
