import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Important for HttpOnly cookies and CSRF token
});

export const TOKEN_KEY = 'accessToken';

// Get CSRF token from cookie
function getCsrfToken(): string | null {
  const cookies = document.cookie.split(';');
  const csrfCookie = cookies.find(c => c.trim().startsWith('XSRF-TOKEN='));
  if (csrfCookie) {
    const token = csrfCookie.split('=')[1];
    // Decode the token (Spring Security encodes it)
    return decodeURIComponent(token);
  }
  return null;
}

// Request interceptor to add CSRF token to requests
api.interceptors.request.use(
  (config) => {
    const token = getCsrfToken();
    if (token) {
      if (!config.headers) {
        config.headers = {};
      }
      config.headers['X-XSRF-TOKEN'] = token;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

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
  // Clean up old token storage format
  const oldToken = localStorage.getItem('jwt_token');
  const oldRefreshToken = localStorage.getItem('refresh_token');
  
  if (oldToken) {
    localStorage.setItem(TOKEN_KEY, oldToken);
    localStorage.removeItem('jwt_token');
  }
  
  if (oldRefreshToken) {
    // Remove old refresh token from localStorage since we now use HttpOnly cookies
    localStorage.removeItem('refresh_token');
  }
  
  const accessToken = getAccessToken();
  if (accessToken) {
    api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
  }
}

// Response interceptor for automatic token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        // Call refresh endpoint with HttpOnly cookies
        const refreshResponse = await axios.post(`${API_BASE_URL}/api/auth/refresh`, {}, {
          withCredentials: true // Important for cookies
        });
        
        // Update access token in memory
        const responseData = refreshResponse.data as any;
        const newAccessToken = responseData.accessToken || responseData.token;
        
        if (newAccessToken) {
          saveAccessToken(newAccessToken);
        } else {
          throw new Error('No access token in refresh response');
        }
        
        // Update Authorization header for the original request
        originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`;
        
        // Retry original request
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed, redirect to login
        removeAccessToken();
        
        // Only redirect if we're not already on login/register page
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