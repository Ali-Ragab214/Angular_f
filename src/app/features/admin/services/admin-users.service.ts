import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, switchMap } from 'rxjs';
import { AuthRefreshService } from '../../auth/services/auth-refresh.service';
import type { PatchUserResponse, UsersListResponse } from '../models/admin-user.model';

const USERS_API = 'http://localhost:4000/users';

@Injectable({
  providedIn: 'root',
})
export class AdminUsersService {
  private readonly http = inject(HttpClient);
  private readonly authRefresh = inject(AuthRefreshService);

  getUsers(): Observable<UsersListResponse> {
    return this.authRefresh
      .ensureAccessTokenFresh()
      .pipe(switchMap(() => this.http.get<UsersListResponse>(USERS_API)));
  }

  updateUserRole(userId: string, role: string): Observable<PatchUserResponse> {
    return this.authRefresh
      .ensureAccessTokenFresh()
      .pipe(
        switchMap(() =>
          this.http.patch<PatchUserResponse>(`${USERS_API}/${userId}/role`, { role }),
        ),
      );
  }
}
