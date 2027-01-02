import axios from 'axios';

// Base URL from environment variable or default
const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://tripwise-8w47.onrender.com';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  // The free-tier server and database can take a while to wake up after being idle
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const TOKEN_KEY = 'accessToken';

// Helper functions for token management
export function saveAccessToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
  api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
}

export function getAccessToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function removeAccessToken() {
  localStorage.removeItem(TOKEN_KEY);
  delete api.defaults.headers.common['Authorization'];
}

// Initialize axios with stored token on app start
export function initializeAuth() {
  const accessToken = getAccessToken();
  if (accessToken) {
    api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
  }
}

// Request interceptor to add JWT token to requests
api.interceptors.request.use(
  (config) => {
    const token = getAccessToken();
    if (token) {
      if (!config.headers) {
        config.headers = {};
      }
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for automatic token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // Handle network errors gracefully
    if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
      console.warn('Backend server is not available. Some features may be limited.');
      return Promise.reject(error);
    }
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        // Call refresh endpoint
        const refreshResponse = await axios.post(`${API_BASE_URL}/api/auth/refresh`, {
          token: getAccessToken()
        });
        
        // Update access token
        const responseData = refreshResponse.data as any;
        const newAccessToken = responseData.accessToken || responseData.token;
        
        if (newAccessToken) {
          saveAccessToken(newAccessToken);
          originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`;
          return api(originalRequest);
        } else {
          removeAccessToken();
          if (!window.location.pathname.includes('/login') && !window.location.pathname.includes('/register')) {
            window.location.href = '/login';
          }
          // Geef een duidelijke foutmelding terug als refresh token niet gevonden is
          if (
            error.response?.data?.message?.toLowerCase().includes('refresh token not found') ||
            error.message?.toLowerCase().includes('refresh token not found')
          ) {
            error.message = 'Je sessie is verlopen of je inloggegevens zijn onjuist. Log opnieuw in.';
          }
          return Promise.reject(error);
        }
      } catch (refreshError) {
        removeAccessToken();
        if (!window.location.pathname.includes('/login') && !window.location.pathname.includes('/register')) {
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);

export default api;
