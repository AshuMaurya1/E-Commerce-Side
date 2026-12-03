import axios from 'axios';

export function resolveApiBaseUrl(rawUrl) {
  const trimmed = String(rawUrl || '').trim().replace(/\/+$/, '');
  if (!trimmed) {
    return '';
  }
  if (trimmed === '/api/v1' || trimmed.endsWith('/api/v1')) {
    return trimmed;
  }
  return `${trimmed}/api/v1`;
}

export function buildApiBaseUrl({
  viteApiUrl = import.meta.env.VITE_API_URL,
  viteApiBaseUrl = import.meta.env.VITE_API_BASE_URL,
  isProd = import.meta.env.PROD,
} = {}) {
  const configured = viteApiUrl || viteApiBaseUrl;
  if (!configured) {
    if (isProd) {
      throw new Error('VITE_API_URL is not configured');
    }
    return 'http://localhost:8080/api/v1';
  }
  return resolveApiBaseUrl(configured);
}

export const API_BASE_URL = buildApiBaseUrl();

let accessToken = null;
let refreshPromise = null;
let onAuthFailure = null;

export function setAccessToken(token) {
  accessToken = token;
}

export function getAccessToken() {
  return accessToken;
}

export function setOnAuthFailure(handler) {
  onAuthFailure = handler;
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const isAuthEndpoint =
      original?.url?.includes('/auth/login') ||
      original?.url?.includes('/auth/register') ||
      original?.url?.includes('/auth/refresh') ||
      original?.url?.includes('/auth/logout');

    if (error.response?.status === 401 && original && !original._retry && !isAuthEndpoint) {
      original._retry = true;
      try {
        if (!refreshPromise) {
          // Keep refresh traffic on the shared client so the same base URL,
          // credentials policy, and interceptor behavior apply to every API call.
          refreshPromise = api
            .post('/auth/refresh')
            .then((res) => {
              const newToken = res.data?.data?.accessToken || null;
              setAccessToken(newToken);
              return newToken;
            })
            .finally(() => {
              refreshPromise = null;
            });
        }
        const newToken = await refreshPromise;
        if (newToken) {
          original.headers.Authorization = `Bearer ${newToken}`;
          return api(original);
        }
        setAccessToken(null);
        if (onAuthFailure) onAuthFailure();
      } catch {
        setAccessToken(null);
        if (onAuthFailure) onAuthFailure();
      }
    }
    return Promise.reject(error);
  }
);
