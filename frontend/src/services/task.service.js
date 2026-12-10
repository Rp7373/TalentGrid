import { apiFetch } from './httpClient';

const TASKS_PATH = '/tasks';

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
 * Create a new task within an engagement (Business only)
 */
export const createTask = async (taskData) => {
  return apiFetch(TASKS_PATH, {
    method: 'POST',
    body: JSON.stringify(taskData),
  });
};

/**
 * Get all tasks for an engagement
 */
export const getTasksByEngagement = async (engagementId, filters = {}) => {
  const query = buildQueryString(filters);
  return apiFetch(`${TASKS_PATH}/engagement/${engagementId}${query}`, {
    method: 'GET',
  });
};

/**
 * Get task by ID
 */
export const getTaskById = async (id) => {
  return apiFetch(`${TASKS_PATH}/${id}`, {
    method: 'GET',
  });
};

/**
 * Update task details (Business only)
 */
export const updateTask = async (id, taskData) => {
  return apiFetch(`${TASKS_PATH}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(taskData),
  });
};

/**
 * Update task progress status (Todo, In Progress, In Review, Completed)
 */
export const updateTaskStatus = async (id, status) => {
  return apiFetch(`${TASKS_PATH}/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
};
