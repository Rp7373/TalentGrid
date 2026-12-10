import { apiFetch } from './httpClient';

const PROJECTS_PATH = '/projects';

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
  return apiFetch(`${PROJECTS_PATH}${query}`, {
    method: 'GET',
  });
};

/**
 * Get distinct categories with active counts
 */
export const getProjectCategories = async () => {
  return apiFetch(`${PROJECTS_PATH}/categories`, {
    method: 'GET',
  });
};

/**
 * Get distinct skills
 */
export const getProjectSkills = async () => {
  return apiFetch(`${PROJECTS_PATH}/skills`, {
    method: 'GET',
  });
};

/**
 * Get recommended projects for logged in student
 */
export const getRecommendedProjects = async () => {
  return apiFetch(`${PROJECTS_PATH}/recommendations`, {
    method: 'GET',
  });
};

/**
 * Get project details by ID
 */
export const getProjectById = async (id) => {
  return apiFetch(`${PROJECTS_PATH}/${id}`, {
    method: 'GET',
  });
};

/**
 * Get business user's own projects
 */
export const getMyProjects = async (params = {}) => {
  const query = buildQueryString(params);
  return apiFetch(`${PROJECTS_PATH}/my-projects${query}`, {
    method: 'GET',
  });
};

/**
 * Create a new project (draft or open)
 */
export const createProject = async (projectData) => {
  return apiFetch(`${PROJECTS_PATH}`, {
    method: 'POST',
    body: JSON.stringify(projectData),
  });
};

/**
 * Update an existing project
 */
export const updateProject = async (id, projectData) => {
  return apiFetch(`${PROJECTS_PATH}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(projectData),
  });
};

/**
 * Publish a draft project to Open
 */
export const publishProject = async (id) => {
  return apiFetch(`${PROJECTS_PATH}/${id}/publish`, {
    method: 'PATCH',
  });
};

/**
 * Revert open project to Draft
 */
export const unpublishProject = async (id) => {
  return apiFetch(`${PROJECTS_PATH}/${id}/unpublish`, {
    method: 'PATCH',
  });
};

/**
 * Close a project
 */
export const closeProject = async (id) => {
  return apiFetch(`${PROJECTS_PATH}/${id}/close`, {
    method: 'PATCH',
  });
};

/**
 * Cancel a project with reason
 */
export const cancelProject = async (id, reason = '') => {
  return apiFetch(`${PROJECTS_PATH}/${id}/cancel`, {
    method: 'PATCH',
    body: JSON.stringify({ reason }),
  });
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
