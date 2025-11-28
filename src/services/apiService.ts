import { getToken, removeToken, refreshToken } from './authService';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

export async function apiFetch(input: RequestInfo, init: RequestInit = {}): Promise<Response> {
  const token = getToken();
  const headers = new Headers(init.headers || {});
  
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  
  // Convert relative URLs to absolute URLs
  const url = typeof input === 'string' && input.startsWith('/') 
    ? `${API_BASE_URL}${input}` 
    : input;

  // Debug outgoing request (URL, method, Authorization header)
  try {
    console.debug('apiFetch ->', {
      url,
      method: (init && (init as RequestInit).method) || 'GET',
      authorization: headers.get('Authorization')
    });
  } catch (err) {
    // ignore logging failures
  }

  const response = await fetch(url, { ...init, headers });
  
  // Handle 401 responses by removing invalid token and redirecting to login
  if (response.status === 401) {
    // Try to refresh the token once before logging out
    try {
      const ok = await refreshToken();
      if (ok) {
        // New token saved — retry the original request once
        const newToken = getToken();
        if (newToken) headers.set('Authorization', `Bearer ${newToken}`);
        const retryResp = await fetch(url, { ...init, headers });
        if (retryResp.status !== 401) return retryResp;
        // if still 401 fall through to logout
      }
    } catch (err) {
      console.error('Error during token refresh retry:', err);
    }

    // Refresh failed or retry still unauthorized: remove token and dispatch logout
    removeToken();
    try {
      window.dispatchEvent(new CustomEvent('app:logout'));
    } catch (err) {
      console.warn('Could not dispatch app:logout event', err);
    }
    throw new Error('Unauthorized - please login again');
  }
  
  return response;
}
