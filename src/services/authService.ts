import api, { saveAccessToken, getAccessToken, removeAccessToken, initializeAuth as initAuth } from './axiosConfig';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://tripwise-8w47.onrender.com';

export const TOKEN_KEY = 'accessToken';
const USER_ID_KEY = 'userId';

function saveUserId(userId: unknown) {
  try {
    if (userId !== undefined && userId !== null) localStorage.setItem(USER_ID_KEY, String(userId));
  } catch {}
}

function getStoredUserId(): number | undefined {
  try {
    const v = localStorage.getItem(USER_ID_KEY);
    return v ? Number(v) : undefined;
  } catch {
    return undefined;
  }
}

// Export token management functions
export { saveAccessToken as saveToken, getAccessToken as getToken, removeAccessToken as removeToken };

// Re-export initializeAuth
export const initializeAuth = initAuth;

// Remove refresh token functions since we now use HttpOnly cookies
export function isAuthenticated(): boolean {
  const token = getAccessToken();
  if (!token) return false;
  
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

export async function validateTokenWithBackend(): Promise<boolean> {
  const token = getAccessToken();
  if (!token) return false;
  
  try {
    const resp = await api.get('/api/users/me');
    return resp.status === 200;
  } catch (err) {
    // Network errors should not log user out - return true to keep session
    return true;
  }
}

export function getCurrentUser(): { username: string; userId?: number } | null {
  const token = getAccessToken();
  if (!token) return null;
  
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    
    const payload = JSON.parse(atob(parts[1]));
    if (payload.exp * 1000 <= Date.now()) return null;
    
    return {
      username: payload.sub || payload.username,
      userId: payload.userId || payload.user_id || payload.id || getStoredUserId()
    };
  } catch {
    return null;
  }
}

export function logout(): void {
  // Call logout endpoint to clear HttpOnly cookie
  api.post('/api/auth/logout').catch(() => {
    // Ignore errors, still clear local token
  });
  
  removeAccessToken();
  try { localStorage.removeItem(USER_ID_KEY); } catch {}
}

export function getLastRegisteredUser(): { username: string; email: string } | null {
  try {
    const data = localStorage.getItem('last_registered_user');
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export function saveLastLoggedUser(username: string) {
  try {
    localStorage.setItem('last_logged_user', JSON.stringify({ username }));
  } catch {
    // ignore
  }
}

export function getLastLoggedUser(): { username: string } | null {
  try {
    const data = localStorage.getItem('last_logged_user');
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export async function login(username: string, password: string): Promise<void> {
  try {
    const response = await api.post('/api/auth/login', {
      username,
      password
    });
    
    const data = response.data as any;
    
    // Backend might send either 'token' or 'accessToken'
    const accessToken = data.accessToken || data.token;
    
    if (!accessToken) {
      throw new Error('No access token received from server');
    }

    saveAccessToken(accessToken);
    saveUserId(data.userId);
    // Persist last logged username for autofill convenience
    try {
      saveLastLoggedUser(username);
    } catch {}
  } catch (error: any) {
    if (error.code === 'ERR_NETWORK') {
      throw new Error('Cannot connect to backend server. Please ensure it\'s running on ' + API_BASE_URL);
    }
    throw new Error(error.response?.data?.message || error.message || 'Login failed');
  }
}

export async function register(username: string, email: string, password: string): Promise<void> {
  try {
    const response = await api.post('/api/auth/register', {
      username,
      email,
      password
    });
    
    const data = response.data as any;
    
    // Backend might send either 'token' or 'accessToken'
    const accessToken = data.accessToken || data.token;
    
    if (!accessToken) {
      throw new Error('No access token received from server');
    }

    saveAccessToken(accessToken);
    saveUserId(data.userId);
    
    localStorage.setItem('last_registered_user', JSON.stringify({ username, email }));
  } catch (error: any) {
    if (error.code === 'ERR_NETWORK') {
      throw new Error('Cannot connect to backend server. Please ensure it\'s running on ' + API_BASE_URL);
    }
    throw new Error(error.response?.data?.message || error.message || 'Registration failed');
  }
}

/**
 * Manual token refresh function (mostly for testing)
 * The automatic refresh is handled by axios interceptor
 */
export async function refreshToken(): Promise<boolean> {
  try {
    const response = await api.post('/api/auth/refresh');
    const data = response.data as any;
    
    if (data && data.accessToken) {
      saveAccessToken(data.accessToken);
      saveUserId(data.userId);
      return true;
    }
    return false;
  } catch (err) {
    return false;
  }
}

/**
 * Change password for the current user
 */
export async function changePassword(
  currentPassword: string,
  newPassword: string,
  confirmPassword: string
): Promise<void> {
  try {
    await api.patch('/api/users/me/change-password', {
      currentPassword,
      newPassword,
      confirmPassword
    });
  } catch (error: any) {
    throw new Error(error.response?.data?.error || error.message || 'Failed to change password');
  }
}

/**
 * Request a password reset token
 */
export async function forgotPassword(username: string, email: string): Promise<string> {
  try {
    const response = await api.post('/api/auth/forgot-password', {
      username,
      email
    });
    
    const data = response.data as any;
    return data.token || '';
  } catch (error: any) {
    throw new Error(error.response?.data?.error || error.message || 'Failed to request password reset');
  }
}

/**
 * Reset password using a token
 */
export async function resetPassword(
  token: string,
  newPassword: string,
  confirmPassword: string
): Promise<void> {
  try {
    await api.post('/api/auth/reset-password', {
      token,
      newPassword,
      confirmPassword
    });
  } catch (error: any) {
    throw new Error(error.response?.data?.error || error.message || 'Failed to reset password');
  }
}

/**
 * Validate a password reset token
 */
export async function validateResetToken(token: string): Promise<boolean> {
  try {
    const response = await api.get('/api/auth/validate-reset-token', {
      params: { token }
    });
    const data = response.data as { valid?: boolean };
    return data.valid === true;
  } catch (error) {
    return false;
  }
}

