const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

export const TOKEN_KEY = 'jwt_token';
export const REFRESH_TOKEN_KEY = 'refresh_token';

export function saveToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function removeToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export function saveRefreshToken(refreshToken: string) {
  localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function removeRefreshToken() {
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

export function isAuthenticated(): boolean {
  const token = getToken();
  if (!token) return false;
  
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

export async function validateTokenWithBackend(): Promise<boolean> {
  const token = getToken();
  if (!token) return false;
  
  try {
    const resp = await fetch(`${API_BASE_URL}/api/users/me`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      }
    });

    return resp.ok;
  } catch (err) {
    // Network errors should not log user out - return true to keep session
    return true;
  }
}

export function getCurrentUser(): { username: string; userId?: number } | null {
  const token = getToken();
  if (!token) return null;
  
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    
    const payload = JSON.parse(atob(parts[1]));
    if (payload.exp * 1000 <= Date.now()) return null;
    
    return {
      username: payload.sub || payload.username,
      userId: payload.userId || payload.user_id || payload.id
    };
  } catch {
    return null;
  }
}

export function logout(): void {
  removeToken();
}

export function getLastRegisteredUser(): { username: string; email: string } | null {
  try {
    const data = localStorage.getItem('last_registered_user');
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export async function login(username: string, password: string): Promise<void> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({ username, password })
    });
    
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      throw new Error('Server is not responding with JSON. Please check if backend is running on ' + API_BASE_URL);
    }
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || `Login failed (${response.status})`);
    }
    
    if (!data.token) {
      throw new Error('No token received from server');
    }

    saveToken(data.token);
    if (data.refreshToken) {
      saveRefreshToken(data.refreshToken);
    }
  } catch (error: any) {
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error('Cannot connect to backend server. Please ensure it\'s running on ' + API_BASE_URL);
    }
    throw error;
  }
}

export async function register(username: string, email: string, password: string): Promise<void> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({ username, email, password })
    });
    
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      throw new Error('Server is not responding with JSON. Please check if backend is running on ' + API_BASE_URL);
    }
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || `Registration failed (${response.status})`);
    }
    
    if (!data.token) {
      throw new Error('No token received from server');
    }

    saveToken(data.token);
    if (data.refreshToken) {
      saveRefreshToken(data.refreshToken);
    }
    
    localStorage.setItem('last_registered_user', JSON.stringify({ username, email }));
  } catch (error: any) {
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error('Cannot connect to backend server. Please ensure it\'s running on ' + API_BASE_URL);
    }
    throw error;
  }
}

/**
 * Try refreshing the access token.
 * Strategy:
 * 1) Try calling /api/auth/refresh with credentials include (httpOnly cookie refresh flow)
 * 2) If that fails or backend doesn't use cookies, attempt POST /api/auth/refresh with stored refresh token
 * On success, save and return true. On failure return false.
 */
export async function refreshToken(): Promise<boolean> {
  try {
    // First try cookie-based refresh (credentials include)
    const cookieResp = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' }
    });

    if (cookieResp.ok) {
      const data = await cookieResp.json().catch(() => null);
      if (data && data.token) {
        saveToken(data.token);
        if (data.refreshToken) saveRefreshToken(data.refreshToken);
      }
      return true;
    }

    // Fallback: use stored refresh token in localStorage
    const stored = getRefreshToken();
    if (!stored) return false;

    const resp = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: stored })
    });

    if (!resp.ok) return false;
    const data = await resp.json();
    if (data && data.token) {
      saveToken(data.token);
      if (data.refreshToken) saveRefreshToken(data.refreshToken);
      return true;
    }
    return false;
  } catch (err) {
    return false;
  }
}

