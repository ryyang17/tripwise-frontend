# Frontend Authentication Setup

This guide explains how authentication works in the TripWise frontend and how to set it up.

## How Authentication Works

- **Access Token**: Short-lived JWT, stored in localStorage. Used for API requests.
- **Refresh Token**: Long-lived JWT, stored as an HttpOnly cookie (set by backend). Used to get new access tokens automatically.

## Setup Steps

1. **Axios Configuration**

   - All API requests use a central axios instance (`src/services/axiosConfig.ts`).
   - The axios instance automatically adds the access token to requests.
   - If a request fails with 401 (expired token), axios will automatically call `/api/auth/refresh` to get a new access token using the refresh token cookie.
   - If refresh fails, the user is logged out.

2. **Authentication Service**

   - Login and register use axios and expect the backend to return an access token and set a refresh token cookie.
   - On login, the access token is saved to localStorage and used for future requests.
   - Logout calls `/api/auth/logout` to clear the refresh token cookie and removes the access token from localStorage.

3. **Auth Context**
   - The React context in `src/context/AuthContext.tsx` manages login, logout, and user state.
   - On app startup, it checks for an access token and sets it in axios headers.

## Testing

- Login: Check that you can log in and access protected pages.
- Token Refresh: Simulate token expiry and confirm you stay logged in (access token refreshes automatically).
- Logout: Confirm you are fully logged out and redirected to login.
- Security: The refresh token is stored as an HttpOnly cookie and cannot be accessed by JavaScript.

## Notes

- The backend must send the access token in the response and set the refresh token as an HttpOnly cookie.
- All authentication logic is handled in the frontend; no manual token refresh is needed.

For backend setup, see the backend README.
