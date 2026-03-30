import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080',
  headers: {
    Authorization: `Bearer ${import.meta.env.VITE_API_TOKEN}`,
  },
  timeout: 30000, // 30s timeout for large file uploads
});

// Response interceptor for better error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
      console.error('🔌 Network error — is the backend running on', import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080', '?');
      error.userMessage = 'Cannot connect to backend. Make sure the API server is running.';
    } else if (error.response?.status === 401) {
      error.userMessage = 'Authentication failed. Check your API token.';
    } else if (error.response?.status === 503) {
      error.userMessage = 'Database unavailable. Check Supabase connection.';
    } else if (error.response?.data?.error) {
      error.userMessage = error.response.data.error;
    }
    return Promise.reject(error);
  }
);

export default api;
