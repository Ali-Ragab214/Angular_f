import { Injectable, signal } from '@angular/core';
import { AuthUser } from '../models/auth-response.model';

const KEY_ACCESS = 'accessToken';
const KEY_REFRESH = 'refreshToken';
const KEY_USER = 'user';
const KEY_LEGACY_TOKEN = 'authToken';

@Injectable({
  providedIn: 'root',
})
export class TokenStorageService {
  readonly user = signal<AuthUser | null>(null);

  constructor() {
    this.hydrateUserFromStorage();
  }

  hydrateUserFromStorage(): void {
    const userJson = localStorage.getItem(KEY_USER);
    if (!userJson) {
      this.user.set(null);
      return;
    }
    try {
      this.user.set(JSON.parse(userJson) as AuthUser);
    } catch {
      this.user.set(null);
    }
  }

  getAccessToken(): string | null {
    return localStorage.getItem(KEY_ACCESS) || localStorage.getItem(KEY_LEGACY_TOKEN);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(KEY_REFRESH);
  }

  setSession(accessToken: string, user: AuthUser, refreshToken?: string | null): void {
    localStorage.setItem(KEY_ACCESS, accessToken);
    localStorage.removeItem(KEY_LEGACY_TOKEN);
    if (refreshToken) {
      localStorage.setItem(KEY_REFRESH, refreshToken);
    }
    localStorage.setItem(KEY_USER, JSON.stringify(user));
    this.user.set(user);
  }

  setAccessToken(accessToken: string): void {
    localStorage.setItem(KEY_ACCESS, accessToken);
    localStorage.removeItem(KEY_LEGACY_TOKEN);
  }

  /** After /account/refresh — new access JWT; optional rotated refresh token */
  applyRefreshResult(accessToken: string, newRefreshToken?: string | null): void {
    this.setAccessToken(accessToken);
    if (newRefreshToken) {
      localStorage.setItem(KEY_REFRESH, newRefreshToken);
    }
  }

  clear(): void {
    localStorage.removeItem(KEY_ACCESS);
    localStorage.removeItem(KEY_LEGACY_TOKEN);
    localStorage.removeItem(KEY_REFRESH);
    localStorage.removeItem(KEY_USER);
    this.user.set(null);
  }
}
