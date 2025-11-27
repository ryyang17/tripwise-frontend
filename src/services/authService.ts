const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

export const TOKEN_KEY = 'jwt_token';

export function saveToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function removeToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export function isAuthenticated(): boolean {
  const token = getToken();
  if (!token) return false;
  
  // For JWT tokens, you can decode and check expiration
  // This is a basic check - in production, validate with backend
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
    const response = await fetch(`${API_BASE_URL}/api/auth/validate`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    return response.ok;
  } catch {
    return false;
  }
}

export function getCurrentUser(): { username: string; userId?: number } | null {
  const token = getToken();
  if (!token) return null;
  
  try {
    // JWT tokens have 3 parts separated by dots: header.payload.signature
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    
    const payload = JSON.parse(atob(parts[1]));
    if (payload.exp * 1000 <= Date.now()) return null;
    
    return {
      username: payload.sub || payload.username,
      // Try different possible field names for user ID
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
    console.log('Attempting login for:', username);
    const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({ username, password })
    });
    
    console.log('Login response status:', response.status);
    
    // Check if response is actually JSON
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      throw new Error('Server is not responding with JSON. Please check if backend is running on ' + API_BASE_URL);
    }
    
    const data = await response.json();
    console.log('Login response data:', data);
    
    if (!response.ok) {
      throw new Error(data.message || `Login failed (${response.status})`);
    }
    
    if (!data.token) {
      throw new Error('No token received from server');
    }
    
    console.log('Login successful, saving token');
    saveToken(data.token);
  } catch (error: any) {
    console.error('Login error:', error);
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error('Cannot connect to backend server. Please ensure it\'s running on ' + API_BASE_URL);
    }
    throw error;
  }
}

export async function register(username: string, email: string, password: string): Promise<void> {
  try {
    console.log('Attempting registration for:', username, email);
    const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({ username, email, password })
    });
    
    console.log('Registration response status:', response.status);
    
    // Check if response is actually JSON
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      throw new Error('Server is not responding with JSON. Please check if backend is running on ' + API_BASE_URL);
    }
    
    const data = await response.json();
    console.log('Registration response data:', data);
    
    if (!response.ok) {
      throw new Error(data.message || `Registration failed (${response.status})`);
    }
    
    if (!data.token) {
      throw new Error('No token received from server');
    }
    
    console.log('Registration successful, saving token');
    saveToken(data.token);
    
    // Store registration info for debugging
    localStorage.setItem('last_registered_user', JSON.stringify({ username, email }));
  } catch (error: any) {
    console.error('Registration error:', error);
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error('Cannot connect to backend server. Please ensure it\'s running on ' + API_BASE_URL);
    }
    throw error;
  }
}

