import { apiFetch } from './httpClient';

const NOTIFICATIONS_PATH = '/notifications';

const buildQueryString = (params = {}) => {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.append(key, value);
    }
  });
  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : '';
};

/**
 * Get notifications for authenticated user
 */
export const getNotifications = async (filters = {}) => {
  const query = buildQueryString(filters);
  return apiFetch(`${NOTIFICATIONS_PATH}${query}`, {
    method: 'GET',
  });
};

/**
 * Get unread notifications count
 */
export const getUnreadNotificationCount = async () => {
  return apiFetch(`${NOTIFICATIONS_PATH}/unread-count`, {
    method: 'GET',
  });
};

/**
 * Mark a single notification as read
 */
export const markNotificationAsRead = async (id) => {
  return apiFetch(`${NOTIFICATIONS_PATH}/${id}/read`, {
    method: 'PATCH',
  });
};

/**
 * Mark all notifications as read
 */
export const markAllNotificationsAsRead = async () => {
  return apiFetch(`${NOTIFICATIONS_PATH}/read-all`, {
    method: 'PATCH',
  });
};
