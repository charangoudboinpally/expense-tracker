import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

// Attach JWT token to every request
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

// Log errors clearly, auto-logout on 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      console.error('[API] Network error - backend is unreachable:', error.message);
    } else if (error.response.status === 401) {
      console.warn('[API] 401 Unauthorized - clearing stale token and redirecting to login.');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    } else {
      console.error(`[API] ${error.response.status} Error on ${error.config?.url}:`, error.response.data);
    }
    return Promise.reject(error);
  }
);

// Health check to verify backend connectivity
export const testConnection = async () => {
  try {
    const res = await api.get('/health');
    return res.data?.status === 'ok';
  } catch {
    return false;
  }
};

export default api;
