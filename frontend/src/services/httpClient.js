const configuredApiBaseUrl = import.meta.env?.VITE_API_BASE_URL?.trim();
const API_BASE_URL = (
  configuredApiBaseUrl ||
  (import.meta.env?.PROD
    ? 'https://talentgrid-backend.onrender.com/api'
    : 'http://localhost:5000/api')
).replace(/\/+$/, '');
const REFRESH_ENDPOINT = '/auth/refresh';

const NON_REFRESHABLE_EXACT_PATHS = new Set([
  '/auth/login',
  '/auth/refresh',
  '/auth/logout',
  '/health',
]);

let refreshPromise = null;
let refreshEpoch = 0;
let lastRefreshSucceeded = true;
let lastRefreshError = null;

const authFailureListeners = new Set();

/**
 * Subscribe to authentication failure events triggered when token refresh fails.
 * Returns an unsubscribe cleanup function.
 */
export const subscribeToAuthFailure = (listener) => {
  if (typeof listener !== 'function') {
    return () => {};
  }
  authFailureListeners.add(listener);
  return () => {
    authFailureListeners.delete(listener);
  };
};

const notifyAuthFailure = (error) => {
  authFailureListeners.forEach((listener) => {
    try {
      listener(error);
    } catch {
      // Ignore individual subscriber errors
    }
  });
};

const resolveTarget = (endpoint) => {
  if (typeof Request !== 'undefined' && endpoint instanceof Request) {
    return endpoint;
  }
  if (/^https?:\/\//i.test(endpoint)) {
    return endpoint;
  }
  const normalizedPath = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${API_BASE_URL}${normalizedPath}`;
};

const getRelativeApiPath = (target) => {
  const rawUrl =
    typeof Request !== 'undefined' && target instanceof Request ? target.url : String(target);

  try {
    const baseOrigin =
      typeof window !== 'undefined' && window.location?.origin
        ? window.location.origin
        : 'http://localhost';
    const parsedUrl = new URL(rawUrl, baseOrigin);
    const parsedBase = new URL(API_BASE_URL, baseOrigin);

    const pathname = parsedUrl.pathname.replace(/\/+$/, '');
    const basePath = parsedBase.pathname.replace(/\/+$/, '');

    if (basePath && pathname.startsWith(basePath)) {
      return pathname.slice(basePath.length) || '/';
    }
    return pathname || '/';
  } catch {
    return rawUrl.split('?')[0].replace(/\/+$/, '');
  }
};

const isRefreshEligible = (target, skipAuthRefresh = false) => {
  if (skipAuthRefresh) {
    return false;
  }

  const relativePath = getRelativeApiPath(target);

  if (NON_REFRESHABLE_EXACT_PATHS.has(relativePath)) {
    return false;
  }

  if (relativePath === '/auth/register' || relativePath.startsWith('/auth/register/')) {
    return false;
  }

  return true;
};

const isPlainJsonPayload = (body) => {
  if (body === null || body === undefined) return false;
  if (typeof body !== 'object') return false;
  if (typeof FormData !== 'undefined' && body instanceof FormData) return false;
  if (typeof Blob !== 'undefined' && body instanceof Blob) return false;
  if (typeof URLSearchParams !== 'undefined' && body instanceof URLSearchParams) return false;
  if (body instanceof ArrayBuffer || ArrayBuffer.isView(body)) return false;
  if (typeof ReadableStream !== 'undefined' && body instanceof ReadableStream) return false;
  return true;
};

const cloneBodyForAttempt = (body) => {
  if (typeof FormData !== 'undefined' && body instanceof FormData) {
    const cloned = new FormData();
    for (const [key, value] of body.entries()) {
      cloned.append(key, value);
    }
    return cloned;
  }
  return body;
};

const buildAttemptInitFactory = (options = {}) => {
  const {
    headers: customHeaders,
    body: rawBody,
    credentials,
    ...restOptions
  } = options;
  delete restOptions.skipAuthRefresh;

  const isFormData = typeof FormData !== 'undefined' && rawBody instanceof FormData;
  const isBlobOrParams =
    (typeof Blob !== 'undefined' && rawBody instanceof Blob) ||
    (typeof URLSearchParams !== 'undefined' && rawBody instanceof URLSearchParams);

  const baseHeaders = new Headers(customHeaders || {});

  if (isFormData) {
    // Allow browser to compute multipart boundary automatically
    if (baseHeaders.get('Content-Type')?.toLowerCase() === 'multipart/form-data') {
      baseHeaders.delete('Content-Type');
    }
  } else if (!isBlobOrParams && !baseHeaders.has('Content-Type')) {
    baseHeaders.set('Content-Type', 'application/json');
  }

  const preparedBody = isPlainJsonPayload(rawBody) ? JSON.stringify(rawBody) : rawBody;

  return () => {
    const attemptInit = {
      ...restOptions,
      credentials: credentials ?? 'include',
      headers: new Headers(baseHeaders),
    };

    if (preparedBody !== undefined) {
      attemptInit.body = cloneBodyForAttempt(preparedBody);
    }

    return attemptInit;
  };
};

const parseResponseData = async (response) => {
  if (response.status === 204 || response.status === 205) {
    return {};
  }

  const contentType = response.headers?.get?.('content-type') || '';

  if (typeof response.text !== 'function') {
    if (typeof response.json === 'function') {
      return response.json().catch(() => ({}));
    }
    return {};
  }

  const text = await response.text().catch(() => '');
  if (!text) {
    return {};
  }

  if (contentType.includes('application/json')) {
    try {
      return JSON.parse(text);
    } catch {
      return {};
    }
  }

  try {
    return JSON.parse(text);
  } catch {
    return contentType.includes('text/plain')
      ? { message: text, raw: text }
      : { raw: text };
  }
};

const createApiError = (response, data) => {
  const message =
    (data && typeof data === 'object' && data.message) ||
    `Request failed with status ${response.status}`;
  const error = new Error(message);
  error.status = response.status;
  error.errors = (data && typeof data === 'object' && data.errors) || [];
  if (data && typeof data === 'object' && data.applicationId !== undefined) {
    error.applicationId = data.applicationId;
  }
  error.data = data;
  return error;
};

const performRefresh = async () => {
  const response = await fetch(`${API_BASE_URL}${REFRESH_ENDPOINT}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
  });

  const data = await parseResponseData(response);

  if (!response.ok) {
    const error = createApiError(response, data);
    lastRefreshSucceeded = false;
    lastRefreshError = error;
    refreshEpoch += 1;
    notifyAuthFailure(error);
    throw error;
  }

  lastRefreshSucceeded = true;
  lastRefreshError = null;
  refreshEpoch += 1;
  return data;
};

/**
 * Single-flight refresh helper.
 * Ensures concurrent 401 responses share one in-flight POST /api/auth/refresh call.
 */
export const refreshAccessToken = () => {
  if (!refreshPromise) {
    refreshPromise = performRefresh().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
};

/**
 * Shared HTTP client around fetch() with HttpOnly cookie credentials,
 * transparent single-flight 401 token refresh, and single retry.
 */
export const apiFetch = async (endpoint, options = {}) => {
  const { skipAuthRefresh = false } = options;
  const target = resolveTarget(endpoint);
  const createAttemptInit = buildAttemptInitFactory(options);
  const eligibleForRefresh = isRefreshEligible(target, skipAuthRefresh);
  const hasCustomOptions = Object.keys(options).some((key) => key !== 'skipAuthRefresh');

  const executeAttempt = () => {
    if (typeof Request !== 'undefined' && target instanceof Request) {
      const clonedRequest = target.clone();
      return hasCustomOptions
        ? fetch(clonedRequest, createAttemptInit())
        : fetch(
            new Request(clonedRequest, {
              credentials: clonedRequest.credentials || 'include',
            })
          );
    }
    return fetch(target, createAttemptInit());
  };

  const attemptEpoch = refreshEpoch;
  let response = await executeAttempt();

  if (response.status === 401 && eligibleForRefresh) {
    if (typeof response.body?.cancel === 'function') {
      response.body.cancel().catch(() => {});
    }

    if (refreshEpoch > attemptEpoch) {
      if (!lastRefreshSucceeded && lastRefreshError) {
        throw lastRefreshError;
      }
      response = await executeAttempt();
    } else {
      await refreshAccessToken();
      response = await executeAttempt();
    }
  }

  const data = await parseResponseData(response);

  if (!response.ok) {
    throw createApiError(response, data);
  }

  return data;
};

export { API_BASE_URL };

export default apiFetch;
