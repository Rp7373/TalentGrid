import { apiFetch } from './httpClient';

const VERIFICATION_PATH = '/verification';

export const getAuthorizedUniversities = async () => {
  return apiFetch(`${VERIFICATION_PATH}/universities`, {
    method: 'GET',
  });
};

export const submitVerificationRequest = async (requestData) => {
  return apiFetch(`${VERIFICATION_PATH}/requests`, {
    method: 'POST',
    body: JSON.stringify(requestData),
  });
};

export const getMyVerificationRequests = async () => {
  return apiFetch(`${VERIFICATION_PATH}/requests/me`, {
    method: 'GET',
  });
};

export const getPendingRequests = async () => {
  return apiFetch(`${VERIFICATION_PATH}/requests/pending`, {
    method: 'GET',
  });
};

export const getAllUniversityRequests = async (status = '') => {
  const query = status ? `?status=${encodeURIComponent(status)}` : '';
  return apiFetch(`${VERIFICATION_PATH}/requests${query}`, {
    method: 'GET',
  });
};

export const getRequestById = async (id) => {
  return apiFetch(`${VERIFICATION_PATH}/requests/${id}`, {
    method: 'GET',
  });
};

export const approveRequest = async (id) => {
  return apiFetch(`${VERIFICATION_PATH}/requests/${id}/approve`, {
    method: 'PATCH',
  });
};

export const rejectRequest = async (id, reason) => {
  return apiFetch(`${VERIFICATION_PATH}/requests/${id}/reject`, {
    method: 'PATCH',
    body: JSON.stringify({ reason }),
  });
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
