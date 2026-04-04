import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { PostCard } from '../../components/post-card/post-card';
import { Post } from '../../models/post.model';
import { CommonModule } from '@angular/common';
import { BlogService } from '../../services/blog.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [PostCard, CommonModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  posts: Post[] = [];
  loading = false;
  error: string | null = null;
  constructor(
    private blogService: BlogService,
    private cdr: ChangeDetectorRef,
  ) {}
  ngOnInit(): void {
    this.getPosts();
  }
  getPosts() {
    this.loading = true;

    this.blogService.getPosts().subscribe({
      next: (res) => {
        console.log('API Response:', res);
        console.log('Posts in response:', res.posts);
        this.posts = res.posts;
        console.log('Posts loaded:', this.posts);
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading posts:', err);
        this.error = 'Failed to load posts. Please try again later.';
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }
}
