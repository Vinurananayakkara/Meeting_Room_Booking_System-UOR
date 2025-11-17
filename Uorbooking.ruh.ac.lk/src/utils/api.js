import axios from 'axios';

// Use relative URLs in production, localhost in development
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 second timeout
  // Allow self-signed certificates in development (remove in production)
  // Note: For certbot/SSL issues, ensure certificates are properly configured on the server
});

// Add request interceptor to include auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle network/SSL errors
    if (error.code === 'ECONNABORTED' || error.message === 'Network Error') {
      console.error('Network/SSL error:', error);
      // Don't redirect on network errors, let the component handle it
    } else if (error.response?.status === 401) {
      // Handle unauthorized - redirect to login
      localStorage.removeItem('access_token');
      localStorage.removeItem('auth_user');
      localStorage.removeItem('user');
      // Only redirect if not already on login page
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;

// Helper function to get full API URL (for cases where absolute URL is needed)
export const getApiUrl = (path = '') => {
  const base = import.meta.env.VITE_API_URL || '';
  return base ? `${base}${path}` : path;
};
