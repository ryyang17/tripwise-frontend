import api from './axiosConfig';

// Export the configured axios instance for use throughout the app
export default api;

// For backward compatibility, provide a fetch-like wrapper
export async function apiFetch(input: RequestInfo, init: RequestInit = {}): Promise<Response> {
  try {
    const url = typeof input === 'string' ? input : input.toString();
    const method = init.method || 'GET';
    const headers = init.headers ? Object.fromEntries(new Headers(init.headers).entries()) : {};
    const data = init.body;

    const response = await api({
      url: url.startsWith('/') ? url : url,
      method: method as any,
      headers,
      data: data ? JSON.parse(data.toString()) : undefined,
    });

    // Convert axios response to fetch-like response
    const status = response.status;
    const hasBody = !(status === 204 || status === 205);
    const body = hasBody ? JSON.stringify(response.data ?? {}) : undefined;

    return new Response(body, {
      status,
      statusText: response.statusText,
      headers: new Headers(response.headers as any),
    });
  } catch (error: any) {
    if (error.response) {
      // Convert axios error to fetch-like response
      const status = error.response.status;
      const hasBody = !(status === 204 || status === 205);
      const body = hasBody ? JSON.stringify(error.response.data ?? {}) : undefined;

      return new Response(body, {
        status,
        statusText: error.response.statusText,
        headers: new Headers(error.response.headers as any),
      });
    }
    
    // Handle network errors
    if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
      return new Response(JSON.stringify({ error: 'Backend server unavailable' }), {
        status: 503,
        statusText: 'Service Unavailable',
      });
    }
    
    throw error;
  }
}
