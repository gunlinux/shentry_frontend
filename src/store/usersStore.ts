import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { User } from '../types';
import { userApi } from '../services/api';
import { globalErrorDispatcher } from '../utils/globalErrorDispatcher';

// Cache configuration
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes in milliseconds

interface UsersState {
  users: User[];
  currentUser: User | null;
  loading: boolean;
  error: string | null;
  lastFetched: number | null; // Track when users were last fetched

  // Actions
  fetchUsers: (forceRefresh?: boolean) => Promise<void>;
  createUser: (userData: Omit<User, 'id'>) => Promise<void>;
  updateUser: (id: number, userData: Partial<User>) => Promise<void>;
  deleteUser: (id: number) => Promise<void>;
  setCurrentUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useUsersStore = create<UsersState>()(
  persist(
    (set, get) => ({
      users: [],
      currentUser: null,
      loading: false,
      error: null,
      lastFetched: null,

      fetchUsers: async (forceRefresh = false) => {
        const { users, lastFetched } = get();

        // If we already have users and they were fetched recently (within cache duration)
        // and we're not forcing a refresh, return the cached data
        if (!forceRefresh &&
            users.length > 0 &&
            lastFetched &&
            (Date.now() - lastFetched) < CACHE_DURATION) {
          set({ loading: false });
          return;
        }

        set({ loading: true, error: null });
        try {
          const fetchedUsers = await userApi.getUsers();
          set({
            users: fetchedUsers,
            loading: false,
            lastFetched: Date.now()
          });
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || 'Failed to fetch users';
          set({ error: errorMessage, loading: false });

          // Dispatch the error globally
          globalErrorDispatcher.dispatch({
            message: errorMessage,
            type: error.response?.status === 401 ? 'auth' : 'api',
            details: error
          });

          throw error;
        }
      },

      createUser: async (userData) => {
        set({ loading: true, error: null });
        try {
          const newUser = await userApi.createUser(userData);
          set((state) => ({
            users: [...state.users, newUser],
            loading: false,
            lastFetched: Date.now() // Update lastFetched after creating a user to ensure consistency
          }));
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || 'Failed to create user';
          set({ error: errorMessage, loading: false });

          // Dispatch the error globally
          globalErrorDispatcher.dispatch({
            message: errorMessage,
            type: error.response?.status === 401 ? 'auth' : 'api',
            details: error
          });

          throw error;
        }
      },

      updateUser: async (id, userData) => {
        set({ loading: true, error: null });
        try {
          const updatedUser = await userApi.updateUser(id, userData);
          set((state) => ({
            users: state.users.map(u => u.id === id ? updatedUser : u),
            currentUser: state.currentUser?.id === id ? updatedUser : state.currentUser,
            loading: false,
            lastFetched: Date.now() // Update lastFetched after updating a user to ensure consistency
          }));
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || 'Failed to update user';
          set({ error: errorMessage, loading: false });

          // Dispatch the error globally
          globalErrorDispatcher.dispatch({
            message: errorMessage,
            type: error.response?.status === 401 ? 'auth' : 'api',
            details: error
          });

          throw error;
        }
      },

      deleteUser: async (id) => {
        set({ loading: true, error: null });
        try {
          await userApi.deleteUser(id);
          set((state) => ({
            users: state.users.filter(u => u.id !== id),
            currentUser: state.currentUser?.id === id ? null : state.currentUser,
            loading: false,
            lastFetched: Date.now() // Update lastFetched after deleting a user to ensure consistency
          }));
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || 'Failed to delete user';
          set({ error: errorMessage, loading: false });

          // Dispatch the error globally
          globalErrorDispatcher.dispatch({
            message: errorMessage,
            type: error.response?.status === 401 ? 'auth' : 'api',
            details: error
          });

          throw error;
        }
      },

      setCurrentUser: (user) => set({ currentUser: user }),

      setLoading: (loading) => set({ loading }),

      setError: (error) => set({ error }),
    }),
    {
      name: 'users-storage', // name of the item in the storage (must be unique)
      storage: createJSONStorage(() => localStorage), // Use localStorage for persistent caching
    }
  )
);