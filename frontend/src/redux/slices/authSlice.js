import { createSlice } from '@reduxjs/toolkit';

// Check existing 24-hour session
const getInitialSession = () => {
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');
  const sessionExpiry = localStorage.getItem('session_expires_at');

  if (!token) return { user: null, token: null, isAuthenticated: false };

  // If session has an expiration timestamp, verify if 24 hours have passed
  if (sessionExpiry) {
    const expiryTime = new Date(sessionExpiry).getTime();
    if (Date.now() > expiryTime) {
      // 24hr session expired -> Clean up
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('session_expires_at');
      return { user: null, token: null, isAuthenticated: false };
    }
  }

  let user = null;
  try {
    user = userStr ? JSON.parse(userStr) : null;
  } catch (e) {
    user = null;
  }

  return {
    user,
    token,
    isAuthenticated: !!token && !!user,
  };
};

const initialSession = getInitialSession();

const initialState = {
  user: initialSession.user,
  token: initialSession.token,
  provider: null,
  isAuthenticated: initialSession.isAuthenticated,
  sessionExpiresAt: localStorage.getItem('session_expires_at') || null,
  isLoading: false,
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      const { user, token, provider, session } = action.payload;

      // 24-Hour Session Expiry Calculation
      const sessionExpiry = session?.expires_at || new Date(Date.now() + 24 * 3600 * 1000).toISOString();

      if (user) {
        state.user = user;
        localStorage.setItem('user', JSON.stringify(user));
      }
      if (token) {
        state.token = token;
        state.isAuthenticated = true;
        localStorage.setItem('token', token);
        localStorage.setItem('session_expires_at', sessionExpiry);
        state.sessionExpiresAt = sessionExpiry;
      }
      if (provider !== undefined) {
        state.provider = provider;
      }
    },
    setProviderProfile: (state, action) => {
      state.provider = action.payload;
    },
    logOut: (state) => {
      state.user = null;
      state.token = null;
      state.provider = null;
      state.isAuthenticated = false;
      state.sessionExpiresAt = null;
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('session_expires_at');
    },
  },
});

export const { setCredentials, setProviderProfile, logOut } = authSlice.actions;

export const selectCurrentUser = (state) => state.auth.user;
export const selectCurrentToken = (state) => state.auth.token;
export const selectCurrentProvider = (state) => state.auth.provider;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectIsAdmin = (state) => state.auth.user?.role === 'admin';
export const selectIsProvider = (state) => state.auth.user?.role === 'provider' || (!!state.auth.provider && state.auth.provider.verification_status === 'approved');
export const selectSessionExpiresAt = (state) => state.auth.sessionExpiresAt;

export default authSlice.reducer;
