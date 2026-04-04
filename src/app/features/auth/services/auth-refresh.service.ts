import { HttpBackend, HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, catchError, finalize, map, shareReplay, tap, throwError } from 'rxjs';
import { RefreshResponse } from '../models/auth-response.model';
import { TokenStorageService } from './token-storage.service';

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
}
