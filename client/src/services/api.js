import axios from 'axios';

// Define base URL for server API (can be overridden via environmental variables)
const API_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true, // Crucial for HttpOnly cookies support
});

// Axios Request Interceptor: Attach JWT from local storage if cookies are blocked/disabled
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Axios Response Interceptor: Catch globally common errors (like 401 unauth)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Catch session expiry, clear local token and notify auth state
    if (error && error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      window.dispatchEvent(new CustomEvent('auth:logout'));
    }

    return Promise.reject(error);
  }
);

export default api;
