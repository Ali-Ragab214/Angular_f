import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';

/**
 * Sends the user to login once when refresh fails, preserving return URL.
 * Debounced so parallel 401s do not spam navigation.
 */
@Injectable({
  providedIn: 'root',
})
export class SessionExpiredRedirectService {
  private router = inject(Router);
  private lastRedirectAt = 0;
  private static readonly DEBOUNCE_MS = 1500;

  redirectToLoginPreservingReturnUrl(): void {
    const now = Date.now();
    if (now - this.lastRedirectAt < SessionExpiredRedirectService.DEBOUNCE_MS) {
      return;
    }
    this.lastRedirectAt = now;

    const fullUrl = this.router.url || '/';
    const path = fullUrl.split('?')[0] || '/';

    if (path.startsWith('/auth/')) {
      return;
    }

    void this.router.navigate(['/auth/login'], {
      queryParams: {
        returnUrl: fullUrl.startsWith('/') ? fullUrl : `/${fullUrl}`,
        session: 'expired',
      },
    });
  }
}
