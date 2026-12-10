import { apiFetch } from './httpClient';

const PROFILES_PATH = '/profiles';

export const getStudentProfile = async () => {
  return apiFetch(`${PROFILES_PATH}/student/me`, {
    method: 'GET',
  });
};

export const updateStudentProfile = async (profileData) => {
  return apiFetch(`${PROFILES_PATH}/student/me`, {
    method: 'PUT',
    body: JSON.stringify(profileData),
  });
};

export const getBusinessProfile = async () => {
  return apiFetch(`${PROFILES_PATH}/business/me`, {
    method: 'GET',
  });
};

export const updateBusinessProfile = async (profileData) => {
  return apiFetch(`${PROFILES_PATH}/business/me`, {
    method: 'PUT',
    body: JSON.stringify(profileData),
  });
};

export const getUniversityProfile = async () => {
  return apiFetch(`${PROFILES_PATH}/university/me`, {
    method: 'GET',
  });
};

export const updateUniversityProfile = async (profileData) => {
  return apiFetch(`${PROFILES_PATH}/university/me`, {
    method: 'PUT',
    body: JSON.stringify(profileData),
  });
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
