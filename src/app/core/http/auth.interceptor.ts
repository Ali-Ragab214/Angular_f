import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthRefreshService } from '../../features/auth/services/auth-refresh.service';
import { SessionExpiredRedirectService } from '../../features/auth/services/session-expired-redirect.service';
import { TokenStorageService } from '../../features/auth/services/token-storage.service';
import { SESSION_ENDED_MESSAGE } from './api-error.util';

const API_ORIGIN = 'http://localhost:4000';

function isApiUrl(url: string): boolean {
  return url.startsWith(API_ORIGIN);
}

function isAuthPath(url: string): boolean {
  return (
    url.includes('/account/login') ||
    url.includes('/account/register') ||
    url.includes('/account/refresh')
  );
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const tokens = inject(TokenStorageService);
  const refresh = inject(AuthRefreshService);
  const sessionRedirect = inject(SessionExpiredRedirectService);

  if (!isApiUrl(req.url)) {
    return next(req);
  }

  let outgoing = req;
  const token = tokens.getAccessToken();
  if (token && !isAuthPath(req.url)) {
    outgoing = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` },
    });
  }

  return next(outgoing).pipe(
    catchError((err: HttpErrorResponse) => {
      if (
        err.status !== 401 ||
        isAuthPath(req.url) ||
        req.headers.has('X-Skip-Auth-Refresh')
      ) {
        return throwError(() => err);
      }

      return refresh.refreshAccessToken().pipe(
        switchMap((newToken) =>
          next(
            outgoing.clone({
              setHeaders: { Authorization: `Bearer ${newToken}` },
            }),
          ),
        ),
        catchError(() => {
          sessionRedirect.redirectToLoginPreservingReturnUrl();
          return throwError(
            () =>
              new HttpErrorResponse({
                status: 401,
                statusText: 'Session Ended',
                url: req.url,
                error: { message: SESSION_ENDED_MESSAGE },
              }),
          );
        }),
      );
    }),
  );
};
