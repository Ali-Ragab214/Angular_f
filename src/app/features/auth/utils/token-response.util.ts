import { LoginResponse, RefreshResponse } from '../models/auth-response.model';

/** Normalize refresh token field names from the API */
export function pickRefreshToken(
  res: LoginResponse | RefreshResponse,
): string | null {
  const r = res.refreshToken ?? res.refresh_token;
  return typeof r === 'string' && r.length > 0 ? r : null;
}
