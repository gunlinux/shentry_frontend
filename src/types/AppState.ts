import { User } from './User';
import { Project } from './Project';
import { EnvelopeResponse } from './Envelope';

export interface AppState {
  auth: {
    accessToken: string | null;
    refreshToken: string | null;
    user: User | null;
    isAuthenticated: boolean;
  };
  projects: {
    projects: Project[];
    currentProject: Project | null;
    loading: boolean;
    error: string | null;
  };
  users: {
    users: User[];
    currentUser: User | null;
    loading: boolean;
    error: string | null;
  };
  events: {
    events: EnvelopeResponse[];
    currentEvent: EnvelopeResponse | null;
    loading: boolean;
    error: string | null;
    pagination: {
      page: number;
      total: number;
      limit: number;
    };
  };
}