import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from '../types';
import { authApi, userApi } from '../services/api';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  refreshLoading: boolean; // Loading state specifically for token refresh
  error: string | null;

  // Actions
  login: (access_token: string, refresh_token: string, user: User | null) => void;
  authenticate: (username: string, password: string) => Promise<void>;
  logout: () => void;
  refreshTokens: () => Promise<void>;
  setupTokenRefreshTimer: (accessToken: string) => void;
  fetchUser: (id: number) => Promise<void>;
  updateUser: (userData: Partial<User>) => Promise<void>;
  setUser: (user: User | null) => void;
  setError: (error: string | null) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      loading: false,
      refreshLoading: false,
      error: null,
      
      login: (access_token, refresh_token, user) => {
        set({
          user: user || null,
          accessToken: access_token,
          refreshToken: refresh_token,
          isAuthenticated: true,
          loading: false,
          error: null,
        });

        // Store tokens in localStorage to sync with API service
        localStorage.setItem('accessToken', access_token);
        localStorage.setItem('refreshToken', refresh_token);

        // Set up automatic token refresh
        get().setupTokenRefreshTimer(access_token);
      },

      authenticate: async (username, password) => {
        set({ loading: true, error: null });
        try {
          const response = await authApi.login(username, password);
          const { access_token, refresh_token, user } = response;

          set({
            user: user || null, // The API might not return the user object with login response
            accessToken: access_token,
            refreshToken: refresh_token,
            isAuthenticated: true,
            loading: false,
          });

          // Store tokens in localStorage to sync with API service
          localStorage.setItem('accessToken', access_token);
          localStorage.setItem('refreshToken', refresh_token);

          // Set up automatic token refresh
          get().setupTokenRefreshTimer(access_token);

          // If user isn't returned with login, fetch it separately
          if (!get().user && response.user_id) {
            // If the login response includes a user ID, fetch the user details
            await get().fetchUser(response.user_id);
          }
        } catch (error: any) {
          set({
            user: null,
            accessToken: null,
            refreshToken: null,
            isAuthenticated: false,
            loading: false,
            error: error.response?.data?.message || 'Login failed',
          });
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          throw error;
        }
      },

      setupTokenRefreshTimer: (accessToken: string) => {
        // Decode JWT to get expiration time
        try {
          // Split the token and decode the payload
          const tokenParts = accessToken.split('.');
          if (tokenParts.length !== 3) {
            throw new Error('Invalid JWT token format');
          }

          // JWT payloads are base64url encoded, need to convert to base64
          const payload = tokenParts[1];
          // Replace URL-safe characters before decoding
          const base64Payload = payload.replace(/-/g, '+').replace(/_/g, '/');
          const decodedPayload = atob(base64Payload);
          const payloadObj = JSON.parse(decodedPayload);

          const exp = payloadObj.exp * 1000; // Convert to milliseconds
          const now = Date.now();
          const timeUntilExpiration = exp - now;

          // Refresh token 1 minute before expiration
          const refreshTime = Math.max(timeUntilExpiration - 60000, 0);

          setTimeout(async () => {
            try {
              await get().refreshTokens();
              // After refreshing, set up another timer with the new token
              const newAccessToken = get().accessToken;
              if (newAccessToken) {
                get().setupTokenRefreshTimer(newAccessToken);
              }
            } catch (error) {
              console.error('Token refresh failed:', error);
              // If refresh fails, user should be logged out
              get().logout();
            }
          }, refreshTime);
        } catch (error) {
          console.error('Error decoding token:', error);
          // If we can't decode the token, try to refresh anyway after a fixed interval
          setTimeout(async () => {
            try {
              await get().refreshTokens();
              // After refreshing, set up another timer with the new token
              const newAccessToken = get().accessToken;
              if (newAccessToken) {
                get().setupTokenRefreshTimer(newAccessToken);
              }
            } catch (error) {
              console.error('Token refresh failed:', error);
              // If refresh fails, user should be logged out
              get().logout();
            }
          }, 10 * 60 * 1000); // Try refresh every 10 minutes if we can't decode
        }
      },

      logout: () => {
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
          loading: false,
          error: null,
        });
        // Clear any stored tokens
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
      },
      
      refreshTokens: async () => {
        const refreshToken = get().refreshToken;
        if (!refreshToken) {
          throw new Error('No refresh token available');
        }

        set({ refreshLoading: true });
        try {
          const response = await authApi.refreshToken(refreshToken);
          const { access_token, refresh_token } = response;

          set({
            accessToken: access_token,
            refreshToken: refresh_token,
            refreshLoading: false,
          });

          // Also store the new tokens in localStorage to sync with the API service
          localStorage.setItem('accessToken', access_token);
          localStorage.setItem('refreshToken', refresh_token);
        } catch (error) {
          set({
            user: null,
            accessToken: null,
            refreshToken: null,
            isAuthenticated: false,
            refreshLoading: false,
            error: 'Failed to refresh tokens',
          });
          // Clear localStorage tokens as well if refresh fails
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          throw error;
        }
      },
      
      fetchUser: async (id: number) => {
        set({ loading: true });
        try {
          const user = await userApi.getUserById(id);
          set({ user, loading: false });
        } catch (error: any) {
          set({ error: error.response?.data?.message || 'Failed to fetch user', loading: false });
          throw error;
        }
      },
      
      updateUser: async (userData: Partial<User>) => {
        const currentUser = get().user;
        if (!currentUser) {
          throw new Error('No user to update');
        }
        
        set({ loading: true });
        try {
          const updatedUser = await userApi.updateUser(currentUser.id, userData);
          set({ user: updatedUser, loading: false });
        } catch (error: any) {
          set({ error: error.response?.data?.message || 'Failed to update user', loading: false });
          throw error;
        }
      },
      
      setUser: (user) => set({ user }),
      
      setError: (error) => set({ error }),
    }),
    {
      name: 'auth-storage', // name of the item in the storage (must be unique)
    }
  )
);