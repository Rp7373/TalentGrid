const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const VERIFICATION_URL = `${API_BASE_URL}/verification`;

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

export const getAuthorizedUniversities = async () => {
  const response = await fetch(`${VERIFICATION_URL}/universities`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  return handleResponse(response);
};

export const submitVerificationRequest = async (requestData) => {
  const response = await fetch(`${VERIFICATION_URL}/requests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(requestData),
  });
  return handleResponse(response);
};

export const getMyVerificationRequests = async () => {
  const response = await fetch(`${VERIFICATION_URL}/requests/me`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  return handleResponse(response);
};

export const getPendingRequests = async () => {
  const response = await fetch(`${VERIFICATION_URL}/requests/pending`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  return handleResponse(response);
};

export const getAllUniversityRequests = async (status = '') => {
  const query = status ? `?status=${encodeURIComponent(status)}` : '';
  const response = await fetch(`${VERIFICATION_URL}/requests${query}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  return handleResponse(response);
};

export const getRequestById = async (id) => {
  const response = await fetch(`${VERIFICATION_URL}/requests/${id}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  return handleResponse(response);
};

export const approveRequest = async (id) => {
  const response = await fetch(`${VERIFICATION_URL}/requests/${id}/approve`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  return handleResponse(response);
};

export const rejectRequest = async (id, reason) => {
  const response = await fetch(`${VERIFICATION_URL}/requests/${id}/reject`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ reason }),
  });
  return handleResponse(response);
};

const verificationService = {
  getAuthorizedUniversities,
  submitVerificationRequest,
  getMyVerificationRequests,
  getPendingRequests,
  getAllUniversityRequests,
  getRequestById,
  approveRequest,
  rejectRequest,
};

export default verificationService;
