import axios from 'axios';

// Resolve API base URL with safe fallbacks for dev and production
const envUrl = import.meta.env.VITE_API_URL;
const fallbackBase = (() => {
  if (typeof window !== 'undefined') {
    // In Vite dev (port 5173), default API runs on 4000
    if (window.location.port === '5173') {
      return 'http://localhost:4000';
    }
    // In production, prefer same-origin
    return window.location.origin;
  }
  // SSR or unknown environment
  return 'http://localhost:4000';
})();

const baseURL = `${(envUrl || fallbackBase).replace(/\/$/, '')}/api`;

export const api = axios.create({ baseURL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('qa_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
