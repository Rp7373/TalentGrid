const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const TASKS_URL = `${API_BASE_URL}/tasks`;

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
 * Create a new task within an engagement (Business only)
 */
export const createTask = async (taskData) => {
  const response = await fetch(TASKS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(taskData),
  });
  return handleResponse(response);
};

/**
 * Get all tasks for an engagement
 */
export const getTasksByEngagement = async (engagementId, filters = {}) => {
  const query = buildQueryString(filters);
  const response = await fetch(`${TASKS_URL}/engagement/${engagementId}${query}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  return handleResponse(response);
};

/**
 * Get task by ID
 */
export const getTaskById = async (id) => {
  const response = await fetch(`${TASKS_URL}/${id}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  return handleResponse(response);
};

/**
 * Update task details (Business only)
 */
export const updateTask = async (id, taskData) => {
  const response = await fetch(`${TASKS_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(taskData),
  });
  return handleResponse(response);
};

/**
 * Update task progress status (Todo, In Progress, In Review, Completed)
 */
export const updateTaskStatus = async (id, status) => {
  const response = await fetch(`${TASKS_URL}/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ status }),
  });
  return handleResponse(response);
};
