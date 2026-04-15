import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, computed, inject, OnDestroy, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Post } from '../../../blog/models/post.model';
import { BlogService } from '../../../blog/services/blog.service';
import { AdminDashboardService } from '../../services/admin-dashboard.service';
import { sanitizeApiMessage } from '../../../../core/http/api-error.util';

const API_ORIGIN = 'http://localhost:4000';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css',
})
export class AdminDashboard implements OnDestroy {
  private readonly blog = inject(BlogService);
  private readonly dashboardService = inject(AdminDashboardService);
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);

  readonly posts = signal<Post[]>([]);
  readonly loadingPosts = signal(true);
  readonly postsLoadError = signal<string | null>(null);
  readonly deletingId = signal<string | null>(null);
  readonly listActionError = signal<string | null>(null);

  readonly editingPost = signal<Post | null>(null);
  readonly savingEdit = signal(false);
  readonly editError = signal<string | null>(null);
  editImageFile: File | null = null;
  /** Object URL for a newly chosen file; revoke when clearing. */
  private editNewImageObjectUrl: string | null = null;

  readonly editForm = this.fb.group({
    title: ['', Validators.required],
    content: ['', Validators.required],
    tags: [''],
    published: [false],
  });

  // Stats signals
  readonly totalBalance = signal<number>(0);
  readonly userCount = signal<number>(0);
  readonly avgBalance = signal<number>(0);
  readonly statsLoading = signal(true);
  readonly statsError = signal<string | null>(null);

  readonly totalPosts = computed(() => this.posts().length);
  readonly publishedPosts = computed(() => this.posts().filter((p) => p.published).length);
  readonly draftPosts = computed(() => this.posts().filter((p) => !p.published).length);

  constructor() {
    // Fetch dashboard stats
    this.dashboardService
      .getDashboardStats()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (stats) => {
          this.totalBalance.set(stats.totalUserBalance.totalBalance);
          this.userCount.set(stats.totalUserBalance.userCount);
          this.avgBalance.set(stats.totalUserBalance.avgBalance);
          this.statsLoading.set(false);
          this.statsError.set(null);
        },
        error: (err) => {
          console.error('Dashboard stats error:', err);
          this.statsLoading.set(false);
          const message = this.messageFromError(err);
          this.statsError.set(message || 'Could not load dashboard stats');
        },
      });

    // Fetch posts
    this.blog
      .getAdminAllPosts()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.posts.set(res.posts ?? []);
          this.loadingPosts.set(false);
          this.postsLoadError.set(null);
        },
        error: () => {
          this.posts.set([]);
          this.loadingPosts.set(false);
          this.postsLoadError.set('Could not load posts. Sign in as an admin and try again.');
        },
      });
  }

  ngOnDestroy(): void {
    this.revokeNewImageObjectUrl();
  }

  editCoverPreview(): string | null {
    if (this.editNewImageObjectUrl) return this.editNewImageObjectUrl;
    const p = this.editingPost();
    return p ? this.imageSrc(p) : null;
  }

  imageSrc(post: Post): string | null {
    if (!post.imageUrl) return null;
    return post.imageUrl.startsWith('http') ? post.imageUrl : `${API_ORIGIN}${post.imageUrl}`;
  }

  postId(post: Post): string {
    return post._id || post.id || '';
  }

  openEdit(post: Post): void {
    this.listActionError.set(null);
    this.editError.set(null);
    this.revokeNewImageObjectUrl();
    this.editImageFile = null;
    this.editingPost.set(post);
    this.editForm.patchValue({
      title: post.title,
      content: post.content,
      tags: post.tags?.join(', ') ?? '',
      published: post.published,
    });
  }

  closeEdit(): void {
    this.editingPost.set(null);
    this.editError.set(null);
    this.savingEdit.set(false);
    this.revokeNewImageObjectUrl();
    this.editImageFile = null;
    this.editForm.reset();
  }

  onEditImageSelected(ev: Event): void {
    const input = ev.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    this.revokeNewImageObjectUrl();
    this.editImageFile = file;
    if (file) {
      this.editNewImageObjectUrl = URL.createObjectURL(file);
    }
  }

  clearEditImage(input: HTMLInputElement): void {
    input.value = '';
    this.revokeNewImageObjectUrl();
    this.editImageFile = null;
  }

  private revokeNewImageObjectUrl(): void {
    if (this.editNewImageObjectUrl) {
      URL.revokeObjectURL(this.editNewImageObjectUrl);
      this.editNewImageObjectUrl = null;
    }
  }

  private parseTags(raw: string): string[] {
    return raw
      .split(/[,#\n]+/)
      .map((t) => t.trim())
      .filter(Boolean);
  }

  private buildUpdateFormData(): FormData {
    const { title, content, tags, published } = this.editForm.getRawValue();
    const fd = new FormData();
    fd.append('title', title?.trim() ?? '');
    fd.append('content', content ?? '');
    fd.append('published', published ? 'true' : 'false');
    for (const tag of this.parseTags(tags ?? '')) {
      fd.append('tags', tag);
    }
    if (this.editImageFile) {
      fd.append('image', this.editImageFile, this.editImageFile.name);
    }
    return fd;
  }

  saveEdit(): void {
    const post = this.editingPost();
    if (!post || this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }
    const id = this.postId(post);
    if (!id) return;

    this.editError.set(null);
    this.savingEdit.set(true);
    const fd = this.buildUpdateFormData();

    this.blog.updatePostById(id, fd).subscribe({
      next: (res) => {
        this.savingEdit.set(false);
        const updated = res.post;
        if (updated) {
          this.posts.update((list) =>
            list.map((p) => (this.postId(p) === id ? { ...p, ...updated } : p)),
          );
        }
        this.closeEdit();
      },
      error: (err: unknown) => {
        this.savingEdit.set(false);
        this.editError.set(this.messageFromError(err));
      },
    });
  }

  confirmDelete(post: Post): void {
    const id = this.postId(post);
    if (!id || !confirm(`Delete “${post.title}”? This cannot be undone.`)) return;

    this.listActionError.set(null);
    this.deletingId.set(id);

    this.blog.deletePostById(id).subscribe({
      next: () => {
        this.posts.update((list) => list.filter((p) => this.postId(p) !== id));
        this.deletingId.set(null);
      },
      error: (err: unknown) => {
        this.deletingId.set(null);
        this.listActionError.set(this.messageFromError(err));
      },
    });
  }

  private messageFromError(err: unknown): string {
    let raw: unknown;
    if (err instanceof HttpErrorResponse) {
      raw = err.error?.['message'] ?? err.error?.['error'] ?? err.message;
    } else if (err instanceof Error) {
      raw = err.message;
    } else {
      raw = err;
    }
    return sanitizeApiMessage(typeof raw === 'string' ? raw : String(raw));
  }
}
