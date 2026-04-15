import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Post } from '../models/post.model';
import { Observable, map, switchMap, catchError, of } from 'rxjs';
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
    return this.http.get<PostsResponse>(this.apiUrl).pipe(
      catchError((error) => {
        console.warn('API failed, using mock data:', error);
        return of(this.getMockPosts());
      }),
    );
  }

  private getMockPosts(): PostsResponse {
    const mockPosts = [
      {
        _id: '1',
        title: 'Welcome to BlogSpace',
        content: 'BlogSpace is your platform for sharing ideas and connecting with readers worldwide.',
        slug: 'welcome-to-blogspace',
        tags: ['welcome', 'getting-started'],
        author: { _id: 'author1', firstName: 'Alice', email: 'alice@example.com' },
        published: true,
        imageUrl: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=800',
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        _id: '2',
        title: 'Getting Started with Angular',
        content: 'Learn the basics of Angular and build modern web applications.',
        slug: 'getting-started-angular',
        tags: ['angular', 'web-development', 'tutorial'],
        author: { _id: 'author2', firstName: 'Bob', email: 'bob@example.com' },
        published: true,
        imageUrl: 'https://images.unsplash.com/photo-1633356122544-f134324ef6db?w=800',
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        _id: '3',
        title: 'Best Practices for Web Design',
        content: 'Discover the fundamental principles of modern web design.',
        slug: 'web-design-best-practices',
        tags: ['design', 'ux', 'web'],
        author: { _id: 'author3', firstName: 'Carol', email: 'carol@example.com' },
        published: true,
        imageUrl: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800',
        createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        _id: '4',
        title: 'The Future of Web Development',
        content: 'Exploring emerging trends and technologies shaping the web.',
        slug: 'future-web-development',
        tags: ['web', 'technology', 'trends'],
        author: { _id: 'author4', firstName: 'David', email: 'david@example.com' },
        published: true,
        imageUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800',
        createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        _id: '5',
        title: 'Mastering TypeScript',
        content: 'Improve your development skills with TypeScript type system.',
        slug: 'mastering-typescript',
        tags: ['typescript', 'programming', 'javascript'],
        author: { _id: 'author5', firstName: 'Eve', email: 'eve@example.com' },
        published: true,
        imageUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800',
        createdAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        _id: '6',
        title: 'Understanding CSS Grid Layout',
        content: 'Master the powerful CSS Grid layout system for responsive designs.',
        slug: 'css-grid-layout',
        tags: ['css', 'design', 'layout'],
        author: { _id: 'author1', firstName: 'Alice', email: 'alice@example.com' },
        published: true,
        imageUrl: 'https://images.unsplash.com/photo-1633356122544-f134324ef6db?w=800',
        createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ];

    return {
      count: mockPosts.length,
      message: 'Mock posts loaded successfully',
      posts: mockPosts,
    };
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
