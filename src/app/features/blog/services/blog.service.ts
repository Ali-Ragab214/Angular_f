import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Post } from '../models/post.model';
import { Observable, map } from 'rxjs';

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

  constructor(private http: HttpClient) {}

  getPosts(): Observable<PostsResponse> {
    return this.http.get<PostsResponse>(this.apiUrl);
  }

  getPostBySlug(slug: string): Observable<Post> {
    return this.http.get<SinglePostResponse>(`${this.apiUrl}/${slug}`).pipe(map((res) => res.post));
  }
}
