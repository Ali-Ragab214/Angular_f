import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import type { PatchUserResponse, UsersListResponse } from '../models/admin-user.model';

const USERS_API = 'http://localhost:4000/users';

@Injectable({
  providedIn: 'root',
})
export class AdminUsersService {
  private readonly http = inject(HttpClient);

  getUsers(): Observable<UsersListResponse> {
    return this.http.get<UsersListResponse>(USERS_API);
  }

  updateUserRole(userId: string, role: string): Observable<PatchUserResponse> {
    return this.http.patch<PatchUserResponse>(`${USERS_API}/${userId}`, { role });
  }
}
