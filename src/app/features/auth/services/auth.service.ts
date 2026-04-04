import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { AuthUser, LoginResponse } from '../models/auth-response.model';
import { TokenStorageService } from './token-storage.service';

const API_ACCOUNT = 'http://localhost:4000/account';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);
  private tokens = inject(TokenStorageService);

  readonly user = this.tokens.user;

  getAccessToken(): string | null {
    return this.tokens.getAccessToken();
  }

  getRefreshToken(): string | null {
    return this.tokens.getRefreshToken();
  }

  isLoggedIn(): boolean {
    return !!this.tokens.getAccessToken();
  }

  setSession(accessToken: string, user: AuthUser, refreshToken?: string | null): void {
    this.tokens.setSession(accessToken, user, refreshToken);
  }

  logout(): void {
    this.tokens.clear();
  }

  login(body: { email: string; password: string }) {
    return this.http.post<LoginResponse>(`${API_ACCOUNT}/login`, body, {
      withCredentials: true,
    });
  }

  register(body: { firstName: string; email: string; password: string; role: string }) {
    return this.http.post(`${API_ACCOUNT}/register`, body, { withCredentials: true });
  }
}
