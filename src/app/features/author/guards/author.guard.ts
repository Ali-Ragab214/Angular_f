import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../../auth/services/auth.service';
import { isAuthorUser } from '../../auth/utils/auth-role.util';

export const authorGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.isLoggedIn()) {
    void router.navigate(['/auth/login'], {
      queryParams: { returnUrl: state.url },
    });
    return false;
  }

  if (!isAuthorUser(auth.user())) {
    void router.navigateByUrl('/');
    return false;
  }

  return true;
};
