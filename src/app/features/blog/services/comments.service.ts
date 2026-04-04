import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CommentsListResponse } from '../models/comment.model';

@Injectable({
  providedIn: 'root',
})
export class CommentsService {
  private readonly baseUrl = 'http://localhost:4000/comments/post';

  constructor(private http: HttpClient) {}

  getByPost(postId: string): Observable<CommentsListResponse> {
    return this.http.get<CommentsListResponse>(`${this.baseUrl}/${postId}`);
  }

  create(postId: string, content: string): Observable<unknown> {
    return this.http.post<unknown>(`${this.baseUrl}/${postId}`, { content });
  }
}
