import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Post } from '../models/post.model';
import { Observable, map, switchMap } from 'rxjs';
import { AuthRefreshService } from '../../auth/services/auth-refresh.service';

export interface PostsResponse {
  count: number;
  message: string;
  posts: Post[];
}

export interface SinglePostResponse {
  message: string;
  post: Post;
}

@Injectable({
  providedIn: 'root',
})
export class BlogService {
  private apiUrl = 'http://localhost:4000/posts';
  private adminAllPostsUrl = 'http://localhost:4000/posts/admin/all-posts';
  private authorPostsUrl = 'http://localhost:4000/posts/user/posts';
  private http = inject(HttpClient);
  private authRefresh = inject(AuthRefreshService);

  getPosts(): Observable<PostsResponse> {
    return this.http.get<PostsResponse>(this.apiUrl);
  }

  getAdminAllPosts(): Observable<PostsResponse> {
    return this.authRefresh
      .ensureAccessTokenFresh()
      .pipe(switchMap(() => this.http.get<PostsResponse>(this.adminAllPostsUrl)));
  }

  getAuthorPosts(): Observable<PostsResponse> {
    return this.authRefresh
      .ensureAccessTokenFresh()
      .pipe(switchMap(() => this.http.get<PostsResponse>(this.authorPostsUrl)));
  }

  deletePostById(postId: string): Observable<unknown> {
    return this.authRefresh
      .ensureAccessTokenFresh()
      .pipe(switchMap(() => this.http.delete(`${this.apiUrl}/${postId}`)));
  }

  updatePostById(postId: string, formData: FormData): Observable<SinglePostResponse> {
    return this.authRefresh
      .ensureAccessTokenFresh()
      .pipe(
        switchMap(() => this.http.put<SinglePostResponse>(`${this.apiUrl}/${postId}`, formData)),
      );
  }

  getPostBySlug(slug: string): Observable<Post> {
    return this.http.get<SinglePostResponse>(`${this.apiUrl}/${slug}`).pipe(map((res) => res.post));
  }

  /**
   * Multipart create post. Do not set Content-Type — the client adds the boundary.
   * Fields: title, content, published (string "true"|"false"), tags (repeated per tag), optional image.
   */
  createPost(formData: FormData): Observable<SinglePostResponse> {
    return this.authRefresh
      .ensureAccessTokenFresh()
      .pipe(switchMap(() => this.http.post<SinglePostResponse>(this.apiUrl, formData)));
  }
}
