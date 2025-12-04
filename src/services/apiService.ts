import { getToken, refreshToken } from './authService';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

export async function apiFetch(input: RequestInfo, init: RequestInit = {}): Promise<Response> {
  const token = getToken();
  const headers = new Headers(init.headers || {});
  
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  
  const url = typeof input === 'string' && input.startsWith('/') 
    ? `${API_BASE_URL}${input}` 
    : input;

  const response = await fetch(url, { ...init, headers });
  
  if (response.status === 401) {
    // Only try to refresh token if we actually have a token
    if (token) {
      try {
        const ok = await refreshToken();
        if (ok) {
          const newToken = getToken();
          if (newToken) {
            headers.set('Authorization', `Bearer ${newToken}`);
            const retryResp = await fetch(url, { ...init, headers });
            if (retryResp.status !== 401) return retryResp;
          }
        }
      } catch (err) {
        console.warn('Token refresh failed:', err);
      }
    }

    // Only force logout if we're in an authenticated context
    // Don't auto-logout on navigation/page reload
    if (token && window.location.pathname !== '/login' && window.location.pathname !== '/register') {
      // Give user a chance - don't immediately logout
      // Let the component handle the error appropriately
      console.warn('Authentication required - token may be expired');
    }
    
    // Don't automatically remove token or dispatch logout
    // Let the calling component decide what to do
    throw new Error('Unauthorized - please login again');
  }
  
  return response;
}
