import { User } from './User';

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  user?: User; // User might be returned with login, but not always
  user_id?: number; // Or just the user ID might be returned
}

export interface RefreshTokenResponse {
  access_token: string;
  refresh_token: string;
}