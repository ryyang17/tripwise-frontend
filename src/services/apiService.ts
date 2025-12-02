import { getToken, removeToken, refreshToken } from './authService';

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
    try {
      const ok = await refreshToken();
      if (ok) {
        const newToken = getToken();
        if (newToken) headers.set('Authorization', `Bearer ${newToken}`);
        const retryResp = await fetch(url, { ...init, headers });
        if (retryResp.status !== 401) return retryResp;
      }
    } catch (err) {
      // Token refresh failed, proceed to logout
    }

    removeToken();
    window.dispatchEvent(new CustomEvent('app:logout'));
    throw new Error('Unauthorized - please login again');
  }
  
  return response;
}
