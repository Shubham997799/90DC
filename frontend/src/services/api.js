import axios from 'axios';

const envUrl = import.meta.env.VITE_API_BASE_URL || '';
const isLocalhostInProd = import.meta.env.PROD && (envUrl.includes('localhost') || envUrl.includes('127.0.0.1'));
const rawBaseUrl = (
  (!isLocalhostInProd && envUrl) ||
  (import.meta.env.PROD ? 'https://nine0dc-1.onrender.com' : 'http://localhost:8080')
).replace(/\/+$/, '');

export const API_BASE_URL = rawBaseUrl.endsWith('/api') ? rawBaseUrl : `${rawBaseUrl}/api`;

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 25000,
  headers: {
    'Content-Type': 'application/json',
  },
});

let refreshPromise = null;

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('nd_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const reqUrl = originalRequest?.url || '';
    const isAuthApi =
      reqUrl.includes('/auth/login') ||
      reqUrl.includes('/auth/register') ||
      reqUrl.includes('/auth/refresh') ||
      reqUrl.includes('/auth/verify-email');

    if (error.response && error.response.status === 401 && !isAuthApi && !originalRequest?._retry) {
      const refreshToken = localStorage.getItem('nd_refresh_token');
      if (refreshToken) {
        originalRequest._retry = true;
        try {
          if (!refreshPromise) {
            refreshPromise = axios
              .post(`${API_BASE_URL}/auth/refresh`, { refreshToken }, { timeout: 25000 })
              .then((res) => {
                const payload = res.data?.data;
                if (!payload?.token) throw new Error('No token in refresh response');
                localStorage.setItem('nd_token', payload.token);
                if (payload.refreshToken) {
                  localStorage.setItem('nd_refresh_token', payload.refreshToken);
                }
                if (payload.user) {
                  localStorage.setItem('nd_user', JSON.stringify(payload.user));
                }
                return payload.token;
              })
              .finally(() => {
                refreshPromise = null;
              });
          }
          const newToken = await refreshPromise;
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return api(originalRequest);
        } catch {
          // Refresh failed -> fall through to sign-out redirect
        }
      }

      const path = window.location.pathname;
      const isAuthPath =
        path.startsWith('/login') ||
        path.startsWith('/register') ||
        path.startsWith('/verify-email');
      if (!isAuthPath) {
        localStorage.removeItem('nd_token');
        localStorage.removeItem('nd_refresh_token');
        localStorage.removeItem('nd_user');
        sessionStorage.clear();
        window.location.href = '/login';
      }
    }

    if (!error.response) {
      error.friendlyMessage =
        error.code === 'ECONNABORTED'
          ? 'The server took too long to respond. Please try again.'
          : 'Network error: unable to reach the 90DC server.';
    }
    return Promise.reject(error);
  }
);

export default api;
