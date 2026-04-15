import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { AuthRefreshService } from '../../auth/services/auth-refresh.service';
import { map, switchMap } from 'rxjs/operators';

const API_BASE = 'http://localhost:4000';

export interface TotalUserBalance {
  totalBalance: number;
  userCount: number;
  avgBalance: number;
}

export interface DashboardStats {
  totalUserBalance: TotalUserBalance;
  totalPosts: number;
}

export interface AdminPostsResponse {
  message: string;
  count: number;
  posts: unknown[];
  stats: DashboardStats;
}

@Injectable({
  providedIn: 'root',
})
export class AdminDashboardService {
  private http = inject(HttpClient);
  private authRefresh = inject(AuthRefreshService);

  /**
   * Fetch dashboard statistics from the admin posts endpoint
   */
  getDashboardStats(): Observable<DashboardStats> {
    return this.authRefresh.ensureAccessTokenFresh().pipe(
      switchMap(() => this.http.get<AdminPostsResponse>(`${API_BASE}/posts/admin/all-posts`)),
      map((response) => {
        if (!response.stats) {
          throw new Error('Invalid stats response: missing stats object');
        }
        return response.stats;
      }),
    );
  }
}
