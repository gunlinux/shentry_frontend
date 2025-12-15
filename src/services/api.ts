import axios from 'axios';
import { User, Project, EnvelopeResponse, LoginResponse, RefreshTokenResponse } from '../types';

// Create axios instance with base configuration
const apiClient = axios.create({
  baseURL: (import.meta as any).env.VITE_API_BASE_URL || 'http://localhost:8000',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add authorization header
apiClient.interceptors.request.use(
  (config) => {
    const accessToken = localStorage.getItem('accessToken');
    if (accessToken && config.headers) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh and retries
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // If the error is due to unauthorized access or forbidden (could be invalid token) and we haven't already tried to refresh the token
    if ((error.response?.status === 401 || error.response?.status === 403) && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) {
          // If no refresh token, redirect to login
          window.location.href = '/login';
          return Promise.reject(error);
        }

        // Call the refresh token endpoint directly with axios to avoid infinite loop
        const refreshResponse = await axios.post<RefreshTokenResponse>(`${apiClient.defaults.baseURL}/api/v1/auth/refresh_token`, {
          refresh_token: refreshToken,
        });
        const { access_token, refresh_token } = refreshResponse.data;

        // Store the new tokens
        localStorage.setItem('accessToken', access_token);
        localStorage.setItem('refreshToken', refresh_token);

        // Update the original request's header with the new token
        originalRequest.headers.Authorization = `Bearer ${access_token}`;

        // Retry the original request
        return apiClient(originalRequest);
      } catch (refreshError) {
        // If refresh token request fails, redirect to login
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    // Check if the request has a retry configuration
    if (!originalRequest._retryCount) {
      originalRequest._retryCount = originalRequest.retryCount || 3; // Default to 3 retries
    }

    if (originalRequest._retryCount > 0 && error.code !== 'ECONNABORTED' && error.message !== 'Network Error') {
      originalRequest._retryCount--;

      // Exponential backoff calculation
      const delay = (originalRequest.retryDelay || 1000) * Math.pow(2, (originalRequest.retryCount || 3) - originalRequest._retryCount - 1);

      // Wait for the calculated delay before retrying
      await new Promise(resolve => setTimeout(resolve, delay));

      // Retry the request
      return apiClient(originalRequest);
    }

    return Promise.reject(error);
  }
);

// Authentication API methods
const authApi = {
  login: async (username: string, password: string): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>('/api/v1/auth/login', {
      login: username,
      password,
    });
    return response.data;
  },

  refreshToken: async (refreshToken: string): Promise<RefreshTokenResponse> => {
    const response = await apiClient.post<RefreshTokenResponse>('/api/v1/auth/refresh_token', {
      refresh_token: refreshToken,
    });
    return response.data;
  },
};

// User API methods
const userApi = {
  getUsers: async () => {
    const response = await apiClient.get<User[]>('/api/v1/users/');
    return response.data;
  },

  getUserById: async (id: number) => {
    const response = await apiClient.get<User>(`/api/v1/users/${id}`);
    return response.data;
  },

  createUser: async (userData: Omit<User, 'id'>) => {
    const response = await apiClient.post<User>('/api/v1/users/', userData);
    return response.data;
  },

  updateUser: async (id: number, userData: Partial<User>) => {
    const response = await apiClient.put<User>(`/api/v1/users/${id}`, userData);
    return response.data;
  },

  deleteUser: async (id: number) => {
    const response = await apiClient.delete(`/api/v1/users/${id}`);
    return response.data;
  },
};

// Project API methods
const projectApi = {
  getProjects: async () => {
    const response = await apiClient.get<Project[]>('/api/v1/projects/');
    return response.data;
  },

  getProjectById: async (id: number) => {
    const response = await apiClient.get<Project>(`/api/v1/projects/${id}`);
    return response.data;
  },

  createProject: async (projectData: Omit<Project, 'id'>) => {
    const response = await apiClient.post<Project>('/api/v1/projects/', projectData);
    return response.data;
  },

  updateProject: async (id: number, projectData: Partial<Project>) => {
    const response = await apiClient.put<Project>(`/api/v1/projects/${id}`, projectData);
    return response.data;
  },

  deleteProject: async (id: number) => {
    const response = await apiClient.delete(`/api/v1/projects/${id}`);
    return response.data;
  },
};

// Event/Envelope API methods
interface EventsResponse {
  items: EnvelopeResponse[];
  page: number;
  total: number;
  limit: number;
}

const eventApi = {
  getAllEvents: async (page: number = 1, limit: number = 20, searchTerm?: string) => {
    const params: any = { page, limit };
    if (searchTerm) params.search = searchTerm;
    const response = await apiClient.get<EnvelopeResponse[]>('/api/v1/projects/events', { params });
    // For now, we'll format the response to match what the store expects
    // In a real scenario, the backend would return this structured response
    return {
      items: response.data,
      page,
      total: response.data.length, // This should come from the actual API response
      limit
    };
  },

  getProjectEvents: async (projectId: number, page: number = 1, limit: number = 20, searchTerm?: string) => {
    const params: any = { page, limit };
    if (searchTerm) params.search = searchTerm;
    const response = await apiClient.get<EnvelopeResponse[]>(`/api/projects/${projectId}/events`, { params });
    // For now, we'll format the response to match what the store expects
    // In a real scenario, the backend would return this structured response
    return {
      items: response.data,
      page,
      total: response.data.length, // This should come from the actual API response
      limit
    };
  },

  getEventById: async (id: number) => {
    const response = await apiClient.get<EnvelopeResponse>(`/api/v1/projects/events/${id}`);
    return response.data;
  },

  getHealthStatus: async () => {
    const response = await apiClient.get('/health/');
    return response.data;
  },
};

// Create a debounced search API object specifically for search operations
const createDebouncedApi = (baseDelay: number = 500) => {
  let activeTimeouts: Map<string, NodeJS.Timeout> = new Map();

  const cancelPreviousRequest = (key: string) => {
    if (activeTimeouts.has(key)) {
      clearTimeout(activeTimeouts.get(key)!);
      activeTimeouts.delete(key);
    }
  };

  return {
    // Debounced search for events
    debouncedSearchEvents: async (searchTerm: string, page: number = 1, limit: number = 20): Promise<EventsResponse> => {
      const key = 'searchEvents';

      // Cancel previous request
      cancelPreviousRequest(key);

      return new Promise((resolve, reject) => {
        const timeoutId = setTimeout(async () => {
          try {
            const response = await eventApi.getAllEvents(page, limit, searchTerm);
            resolve(response);
          } catch (error) {
            reject(error);
          } finally {
            activeTimeouts.delete(key);
          }
        }, baseDelay);

        activeTimeouts.set(key, timeoutId);
      });
    },

    // Debounced search for projects
    debouncedSearchProjects: async (searchTerm: string): Promise<Project[]> => {
      const key = 'searchProjects';

      // Cancel previous request
      cancelPreviousRequest(key);

      return new Promise((resolve, reject) => {
        const timeoutId = setTimeout(async () => {
          try {
            const allProjects = await projectApi.getProjects();
            // Filter projects on the client-side after getting results
            const filteredProjects = allProjects.filter(project =>
              project.name.toLowerCase().includes(searchTerm.toLowerCase())
            );
            resolve(filteredProjects);
          } catch (error) {
            reject(error);
          } finally {
            activeTimeouts.delete(key);
          }
        }, baseDelay);

        activeTimeouts.set(key, timeoutId);
      });
    },

    // Debounced search for users
    debouncedSearchUsers: async (searchTerm: string): Promise<User[]> => {
      const key = 'searchUsers';

      // Cancel previous request
      cancelPreviousRequest(key);

      return new Promise((resolve, reject) => {
        const timeoutId = setTimeout(async () => {
          try {
            const allUsers = await userApi.getUsers();
            // Filter users on the client-side after getting results
            const filteredUsers = allUsers.filter(user =>
              user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
              (user.telegram_chat_id && user.telegram_chat_id.includes(searchTerm))
            );
            resolve(filteredUsers);
          } catch (error) {
            reject(error);
          } finally {
            activeTimeouts.delete(key);
          }
        }, baseDelay);

        activeTimeouts.set(key, timeoutId);
      });
    },

    // Cancel all ongoing debounced requests
    cancelAll: () => {
      activeTimeouts.forEach(timeout => clearTimeout(timeout));
      activeTimeouts.clear();
    }
  };
};

export const debouncedApi = createDebouncedApi(500);

export default apiClient;
export { authApi, userApi, projectApi, eventApi };