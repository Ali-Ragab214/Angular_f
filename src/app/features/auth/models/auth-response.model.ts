export interface AuthUser {
  id: string;
  email: string;
  role?: string;
  firstName?: string;
}

export interface LoginResponse {
  message: string;
  accessToken: string;
  refreshToken?: string;
  refresh_token?: string;
  user: AuthUser;
}

export interface RefreshResponse {
  message: string;
  accessToken: string;
  /** Some APIs rotate refresh tokens on each refresh */
  refreshToken?: string;
  refresh_token?: string;
}
