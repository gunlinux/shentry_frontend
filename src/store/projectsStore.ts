import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Project } from '../types';
import { projectApi } from '../services/api';
import { globalErrorDispatcher } from '../utils/globalErrorDispatcher';

// Cache configuration
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes in milliseconds

interface ProjectsState {
  projects: Project[];
  currentProject: Project | null;
  loading: boolean;
  error: string | null;
  lastFetched: number | null; // Track when projects were last fetched

  // Actions
  fetchProjects: (forceRefresh?: boolean) => Promise<void>;
  createProject: (projectData: Omit<Project, 'id'>) => Promise<void>;
  updateProject: (id: number, projectData: Partial<Project>) => Promise<void>;
  deleteProject: (id: number) => Promise<void>;
  setCurrentProject: (project: Project | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useProjectsStore = create<ProjectsState>()(
  persist(
    (set, get) => ({
      projects: [],
      currentProject: null,
      loading: false,
      error: null,
      lastFetched: null,

      fetchProjects: async (forceRefresh = false) => {
        const { projects, lastFetched } = get();

        // If we already have projects and they were fetched recently (within cache duration)
        // and we're not forcing a refresh, return the cached data
        if (!forceRefresh &&
            projects.length > 0 &&
            lastFetched &&
            (Date.now() - lastFetched) < CACHE_DURATION) {
          set({ loading: false });
          return;
        }

        set({ loading: true, error: null });
        try {
          const fetchedProjects = await projectApi.getProjects();
          set({
            projects: fetchedProjects,
            loading: false,
            lastFetched: Date.now()
          });
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || 'Failed to fetch projects';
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

      createProject: async (projectData) => {
        set({ loading: true, error: null });
        try {
          const newProject = await projectApi.createProject(projectData);
          set((state) => ({
            projects: [...state.projects, newProject],
            loading: false,
            lastFetched: Date.now() // Update lastFetched after creating a project to ensure consistency
          }));
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || 'Failed to create project';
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

      updateProject: async (id, projectData) => {
        set({ loading: true, error: null });
        try {
          const updatedProject = await projectApi.updateProject(id, projectData);
          set((state) => ({
            projects: state.projects.map(p => p.id === id ? updatedProject : p),
            currentProject: state.currentProject?.id === id ? updatedProject : state.currentProject,
            loading: false,
            lastFetched: Date.now() // Update lastFetched after updating a project to ensure consistency
          }));
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || 'Failed to update project';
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

      deleteProject: async (id) => {
        set({ loading: true, error: null });
        try {
          await projectApi.deleteProject(id);
          set((state) => ({
            projects: state.projects.filter(p => p.id !== id),
            currentProject: state.currentProject?.id === id ? null : state.currentProject,
            loading: false,
            lastFetched: Date.now() // Update lastFetched after deleting a project to ensure consistency
          }));
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || 'Failed to delete project';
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

      setCurrentProject: (project) => set({ currentProject: project }),

      setLoading: (loading) => set({ loading }),

      setError: (error) => set({ error }),
    }),
    {
      name: 'projects-storage', // name of the item in the storage (must be unique)
      storage: createJSONStorage(() => localStorage), // Use localStorage for persistent caching
    }
  )
);