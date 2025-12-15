import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { EnvelopeResponse } from '../types';
import { eventApi } from '../services/api';
import { globalErrorDispatcher } from '../utils/globalErrorDispatcher';

// Cache configuration
const CACHE_DURATION = 2 * 60 * 1000; // 2 minutes in milliseconds for events (more time-sensitive)

interface FilterOptions {
  projectId?: number;
  dateFrom?: string;
  dateTo?: string;
  eventType?: string;
  searchTerm?: string;
  level?: string; // For error levels like error, warning, info, debug
  dsn?: string; // For DSN filtering
}

interface EventsState {
  events: EnvelopeResponse[];
  currentEvent: EnvelopeResponse | null;
  loading: boolean;
  error: string | null;
  pagination: {
    page: number;
    total: number;
    limit: number;
  };
  filters: FilterOptions;
  lastFetched: number | null; // Track when events were last fetched

  // Actions
  fetchEvents: (page?: number, limit?: number, forceRefresh?: boolean) => Promise<void>;
  fetchEventsByProject: (projectId: number, page?: number, limit?: number, forceRefresh?: boolean) => Promise<void>;
  fetchEventById: (id: number) => Promise<void>;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setPage: (page: number) => void;
  setFilters: (filters: FilterOptions) => void;
  clearFilters: () => void;
  applyFilters: (forceRefresh?: boolean) => Promise<void>;
}

export const useEventsStore = create<EventsState>()(
  persist(
    (set, get) => ({
      events: [],
      currentEvent: null,
      loading: false,
      error: null,
      pagination: {
        page: 1,
        total: 0,
        limit: 20
      },
      filters: {},
      lastFetched: null,

      fetchEvents: async (page = 1, limit = 20, forceRefresh = false) => {
        const { events, lastFetched } = get();

        // If we already have events and they were fetched recently (within cache duration)
        // and we're not forcing a refresh, return the cached data
        if (!forceRefresh &&
            events.length > 0 &&
            lastFetched &&
            (Date.now() - lastFetched) < CACHE_DURATION) {
          set({ loading: false });
          return;
        }

        set({ loading: true, error: null });
        try {
          const response = await eventApi.getAllEvents(page, limit);
          set({
            events: response.items,
            pagination: {
              page: response.page,
              total: response.total,
              limit: response.limit
            },
            loading: false,
            lastFetched: Date.now()
          });
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || 'Failed to fetch events';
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

      fetchEventsByProject: async (projectId, page = 1, limit = 20, forceRefresh = false) => {
        const { events, lastFetched } = get();

        // If we already have events and they were fetched recently (within cache duration)
        // and we're not forcing a refresh, return the cached data
        if (!forceRefresh &&
            events.length > 0 &&
            lastFetched &&
            (Date.now() - lastFetched) < CACHE_DURATION) {
          set({ loading: false });
          return;
        }

        set({ loading: true, error: null });
        try {
          const response = await eventApi.getProjectEvents(projectId, page, limit);
          set({
            events: response.items,
            pagination: {
              page: response.page,
              total: response.total,
              limit: response.limit
            },
            loading: false,
            lastFetched: Date.now()
          });
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || 'Failed to fetch events for project';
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

      fetchEventById: async (id) => {
        set({ loading: true, error: null });
        try {
          const event = await eventApi.getEventById(id);
          set({ currentEvent: event, loading: false });
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || 'Failed to fetch event';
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

      setLoading: (loading) => set({ loading }),

      setError: (error) => set({ error }),

      setPage: (page) => set((state) => ({ pagination: { ...state.pagination, page } })),

      setFilters: (filters) => set((state) => ({
        filters: { ...state.filters, ...filters }
      })),

      clearFilters: () => set({ filters: {} }),

      applyFilters: async (forceRefresh = false) => {
        const { filters, pagination, lastFetched, events } = get();

        // If we already have events and they were fetched recently (within cache duration)
        // and we're not forcing a refresh, return the cached data
        if (!forceRefresh &&
            events.length > 0 &&
            lastFetched &&
            (Date.now() - lastFetched) < CACHE_DURATION) {
          set({ loading: false });
          return;
        }

        set({ loading: true, error: null });

        try {
          // This would need to be implemented with a search endpoint
          // that supports the filter parameters
          let response;
          if (filters.projectId) {
            response = await eventApi.getProjectEvents(
              filters.projectId,
              pagination.page,
              pagination.limit,
              filters.searchTerm
            );
          } else {
            response = await eventApi.getAllEvents(
              pagination.page,
              pagination.limit,
              filters.searchTerm
            );
          }

          set({
            events: response.items,
            pagination: {
              page: response.page,
              total: response.total,
              limit: response.limit
            },
            loading: false,
            lastFetched: Date.now()
          });
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || 'Failed to fetch events with filters';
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
    }),
    {
      name: 'events-storage', // name of the item in the storage (must be unique)
      storage: createJSONStorage(() => localStorage), // Use localStorage for persistent caching
    }
  )
);