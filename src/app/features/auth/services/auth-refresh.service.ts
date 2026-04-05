import { HttpBackend, HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, catchError, finalize, map, of, shareReplay, tap, throwError } from 'rxjs';
import { RefreshResponse } from '../models/auth-response.model';
import { TokenStorageService } from './token-storage.service';
import { decodeJwtExp } from '../utils/jwt-exp.util';

const API_REFRESH = 'http://localhost:4000/account/refresh';

@Injectable({
  providedIn: 'root',
})
export class AuthRefreshService {
  private httpRaw = new HttpClient(inject(HttpBackend));
  private tokens = inject(TokenStorageService);

  private refresh$?: Observable<string>;

  refreshAccessToken(): Observable<string> {
    if (this.refresh$) {
      return this.refresh$;
    }

    const refreshToken = this.tokens.getRefreshToken();
    const body = refreshToken ? { refreshToken } : {};

    this.refresh$ = this.httpRaw
      .post<RefreshResponse>(API_REFRESH, body, { withCredentials: true })
      .pipe(
        tap((res) => {
          const nextRefresh =
            res.refreshToken ?? res.refresh_token ?? undefined;
          this.tokens.applyRefreshResult(res.accessToken, nextRefresh);
        }),
        map((res) => res.accessToken),
        catchError((err) => {
          this.tokens.clear();
          return throwError(() => err);
        }),
        finalize(() => {
          this.refresh$ = undefined;
        }),
        shareReplay({ bufferSize: 1, refCount: true }),
      );

    return this.refresh$;
  }

  /**
   * Ensures a usable access token before sensitive calls (e.g. multipart create post).
   * If the JWT is missing or expires within `leewaySeconds`, calls `/account/refresh` when a refresh token exists.
   * Opaque (non-JWT) access tokens are sent as-is; 401 + interceptor can still refresh.
   */
  ensureAccessTokenFresh(leewaySeconds = 120): Observable<string> {
    const access = this.tokens.getAccessToken();
    const refreshTok = this.tokens.getRefreshToken();
    const now = Math.floor(Date.now() / 1000);
    const exp = access ? decodeJwtExp(access) : null;
    const expiringOrExpired = exp != null && exp - now < leewaySeconds;

    if (!access && !refreshTok) {
      return throwError(() => new Error('Please sign in to continue.'));
    }
    if (!access && refreshTok) {
      return this.refreshAccessToken();
    }
    if (access && expiringOrExpired && refreshTok) {
      return this.refreshAccessToken();
    }
    if (access && expiringOrExpired && !refreshTok) {
      return of(access);
    }
    return of(access!);
  }
}
