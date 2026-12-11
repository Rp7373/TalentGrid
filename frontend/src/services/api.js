import { API_BASE_URL } from './httpClient';

export const checkHealth = async () => {
  const response = await fetch(`${API_BASE_URL}/health`, {
    credentials: 'include',
  });
  if (!response.ok) {
    throw new Error(`Health check failed with status ${response.status}`);
  }
  return response.json();
};

export default {
  checkHealth,
};
