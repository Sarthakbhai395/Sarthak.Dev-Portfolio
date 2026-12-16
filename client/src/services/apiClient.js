import axios from 'axios';

function resolveApiBaseUrl() {
  const raw = (import.meta.env.VITE_API_BASE_URL || '/api/v1').trim().replace(/\/+$/, '');
  if (!raw) return '/api/v1';
  if (/^https?:\/\/[^/]+$/i.test(raw)) {
    return `${raw}/api/v1`;
  }
  return raw;
}

const API_BASE_URL = resolveApiBaseUrl();

let csrfTokenMemory = '';
let isRefreshing = false;
let refreshSubscribers = [];

function getCookieValue(name) {
  if (typeof document === 'undefined') return '';
  const match = document.cookie.match(new RegExp(`(^| )${name}=([^;]+)`));
  return match ? decodeURIComponent(match[2]) : '';
}

export function setCsrfToken(token) {
  if (token) csrfTokenMemory = token;
}

export async function ensureCsrfToken() {
  const fromCookie = getCookieValue('XSRF-TOKEN');
  if (fromCookie) {
    csrfTokenMemory = fromCookie;
    return fromCookie;
  }
  if (csrfTokenMemory) return csrfTokenMemory;
  const response = await axios.get(`${API_BASE_URL}/auth/csrf`, { withCredentials: true });
  const token = response.data?.data?.csrfToken || '';
  csrfTokenMemory = token;
  return token;
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

const MUTATING_METHODS = new Set(['post', 'put', 'patch', 'delete']);

apiClient.interceptors.request.use(async (config) => {
  const method = (config.method || 'get').toLowerCase();
  if (MUTATING_METHODS.has(method)) {
    const cookieToken = getCookieValue('XSRF-TOKEN');
    const token = cookieToken || csrfTokenMemory || (await ensureCsrfToken().catch(() => ''));
    if (token) {
      config.headers['x-csrf-token'] = token;
    }
  }
  return config;
});

function onRefreshed(error) {
  refreshSubscribers.forEach((cb) => cb(error));
  refreshSubscribers = [];
}

apiClient.interceptors.response.use(
  (response) => {
    const headerCsrf = response.headers?.['x-csrf-token'];
    if (headerCsrf) setCsrfToken(headerCsrf);
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const isAuthEndpoint =
      originalRequest?.url?.includes('/auth/login') ||
      originalRequest?.url?.includes('/auth/refresh') ||
      originalRequest?.url?.includes('/auth/logout') ||
      originalRequest?.url?.includes('/auth/session') ||
      originalRequest?.url?.includes('/auth/me');

    if (status === 401 && originalRequest && !originalRequest._retry && !isAuthEndpoint) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          refreshSubscribers.push((refreshErr) => {
            if (refreshErr) reject(refreshErr);
            else resolve(apiClient(originalRequest));
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const csrf = getCookieValue('XSRF-TOKEN') || csrfTokenMemory;
        await axios.post(
          `${API_BASE_URL}/auth/refresh`,
          {},
          {
            withCredentials: true,
            headers: csrf ? { 'x-csrf-token': csrf } : {},
          }
        );
        isRefreshing = false;
        onRefreshed(null);
        return apiClient(originalRequest);
      } catch (refreshError) {
        isRefreshing = false;
        onRefreshed(refreshError);
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export function extractErrorMessage(error, fallback = 'An unexpected error occurred.') {
  const data = error?.response?.data;
  if (data?.message) return data.message;
  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    return data.errors.map((e) => e.message || e).join(', ');
  }
  return error?.message || fallback;
}

