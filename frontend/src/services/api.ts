import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/v1',
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  },
});

// Intercept requests to attach Bearer token and Locale
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('mk_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  const lang = localStorage.getItem('mk_lang') || 'mr';
  config.headers['X-Locale'] = lang;
  return config;
});

// Intercept responses for auth expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // If unauthorized and has token, clear session
      if (localStorage.getItem('mk_token')) {
        localStorage.removeItem('mk_token');
        localStorage.removeItem('mk_user');
      }
    }
    return Promise.reject(error);
  }
);

export default api;
