const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const PROFILES_URL = `${API_BASE_URL}/profiles`;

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

export const getStudentProfile = async () => {
  const response = await fetch(`${PROFILES_URL}/student/me`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  return handleResponse(response);
};

export const updateStudentProfile = async (profileData) => {
  const response = await fetch(`${PROFILES_URL}/student/me`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(profileData),
  });
  return handleResponse(response);
};

export const getBusinessProfile = async () => {
  const response = await fetch(`${PROFILES_URL}/business/me`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  return handleResponse(response);
};

export const updateBusinessProfile = async (profileData) => {
  const response = await fetch(`${PROFILES_URL}/business/me`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(profileData),
  });
  return handleResponse(response);
};

export const getUniversityProfile = async () => {
  const response = await fetch(`${PROFILES_URL}/university/me`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  return handleResponse(response);
};

export const updateUniversityProfile = async (profileData) => {
  const response = await fetch(`${PROFILES_URL}/university/me`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(profileData),
  });
  return handleResponse(response);
};

const profileService = {
  getStudentProfile,
  updateStudentProfile,
  getBusinessProfile,
  updateBusinessProfile,
  getUniversityProfile,
  updateUniversityProfile,
};

export default profileService;
