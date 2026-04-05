import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, ChangeDetectorRef, HostListener, inject } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { friendlyHttpError, SESSION_ENDED_MESSAGE } from '../../../../core/http/api-error.util';
import { AuthService } from '../../../auth/services/auth.service';
import { BlogService } from '../../services/blog.service';
import { WishlistService } from '../../services/wishlist.service';
import { CommentsService } from '../../services/comments.service';
import { Post } from '../../models/post.model';
import { Comment, CommentAuthor } from '../../models/comment.model';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-post-details',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './post-details.html',
  styleUrl: './post-details.css',
})
export class PostDetails implements OnInit {
  readonly auth = inject(AuthService);
  readonly wishlist = inject(WishlistService);

  post: Post | null = null;
  loading = true;
  error: string | null = null;
  /** Reading progress 0–100 for top highlight bar (#000000) */
  scrollProgress = 0;

  comments: Comment[] = [];
  commentsLoading = false;
  commentsError: string | null = null;

  newCommentText = '';
  submittingComment = false;
  commentFormError: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private blogService: BlogService,
    private commentsService: CommentsService,
    private cdr: ChangeDetectorRef,
  ) {}

  @HostListener('window:scroll')
  onWindowScroll(): void {
    if (!this.post || this.loading || this.error) {
      this.scrollProgress = 0;
      return;
    }
    const el = document.documentElement;
    const scrollable = el.scrollHeight - el.clientHeight;
    this.scrollProgress = scrollable > 0 ? Math.min(100, (el.scrollTop / scrollable) * 100) : 0;
  }

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      const slug = params['slug'];
      if (slug) {
        this.comments = [];
        this.commentsError = null;
        this.getPostBySlug(slug);
      }
    });
  }

  getPostBySlug(slug: string): void {
    this.loading = true;
    this.error = null;

    this.blogService.getPostBySlug(slug).subscribe({
      next: (post) => {
        this.post = post;
        this.loading = false;
        this.cdr.detectChanges();
        this.loadComments();
      },
      error: (err) => {
        console.error('Error loading post:', err);
        this.error = 'Failed to load post details. Please try again.';
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  loadComments(): void {
    if (!this.post?._id) return;
    this.commentsLoading = true;
    this.commentsError = null;
    this.commentsService.getByPost(this.post._id).subscribe({
      next: (res) => {
        const list = res.comments ?? [];
        this.comments = [...list].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );
        this.commentsLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading comments:', err);
        this.commentsError = 'Could not load comments.';
        this.commentsLoading = false;
        this.comments = [];
        this.cdr.detectChanges();
      },
    });
  }

  commentLoginReturnUrl(): string {
    if (!this.post?.slug) return '/';
    return `/post/${this.post.slug}`;
  }

  submitComment(): void {
    if (!this.post?._id || this.submittingComment) return;
    if (!this.auth.isLoggedIn()) {
      this.commentFormError = 'You must be signed in to post a comment.';
      return;
    }
    const content = this.newCommentText.trim();
    if (!content) {
      this.commentFormError = 'Please write something before posting.';
      return;
    }
    this.commentFormError = null;
    this.submittingComment = true;
    this.commentsService.create(this.post._id, content).subscribe({
      next: () => {
        this.newCommentText = '';
        this.submittingComment = false;
        this.loadComments();
      },
      error: (err: HttpErrorResponse) => {
        const raw = err?.error?.message;
        const fromServer = typeof raw === 'string' ? raw : '';
        this.commentFormError =
          fromServer === SESSION_ENDED_MESSAGE
            ? SESSION_ENDED_MESSAGE
            : friendlyHttpError(err.status ?? 0, raw);
        this.submittingComment = false;
        this.cdr.detectChanges();
      },
    });
  }

  private getCommentAuthorId(comment: Comment): string {
    const a = comment.author;
    if (a == null) return '';
    if (typeof a === 'string') return a;
    return (a as CommentAuthor)._id || (a as CommentAuthor).id || '';
  }

  /** Resolved display string from API payload / session (no privacy filter). */
  private resolveCommentAuthorLabel(comment: Comment): string {
    const a = comment.author;
    if (a == null) {
      return 'Member';
    }
    if (typeof a === 'object') {
      const o = a as CommentAuthor;
      if (o.firstName?.trim()) return o.firstName.trim();
      if (o.email?.trim()) {
        const local = o.email.split('@')[0]?.trim();
        return local || o.email.trim();
      }
    }
    const authorId = this.getCommentAuthorId(comment);
    const me = this.auth.user();
    if (me && authorId && me.id === authorId) {
      if (me.firstName?.trim()) return me.firstName.trim();
      const local = me.email?.split('@')[0]?.trim();
      return local || me.email || 'You';
    }
    return 'Member';
  }

  private isAdmin(): boolean {
    const r = this.auth.user()?.role?.toLowerCase();
    return r === 'admin' || r === 'superadmin';
  }

  /**
   * Admins see every commenter's name (from populated author or id match).
   * Other users see names only on their own comments; everyone else is "Member".
   */
  commentDisplayName(comment: Comment): string {
    const me = this.auth.user();
    const authorId = this.getCommentAuthorId(comment);
    const isOwn = !!(me && authorId && me.id === authorId);

    if (this.isAdmin() || isOwn) {
      return this.resolveCommentAuthorLabel(comment);
    }
    return 'Member';
  }

  commentAvatarLetter(comment: Comment): string {
    const name = this.commentDisplayName(comment);
    const parts = name.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase().slice(0, 2);
    }
    const ch = name.charAt(0);
    return ch ? ch.toUpperCase() : '?';
  }

  /** Estimated reading time in minutes */
  get readTime(): number {
    if (!this.post?.content) return 1;
    return Math.max(1, Math.ceil(this.post.content.split(' ').length / 200));
  }

  /** Author initials for avatar */
  get initials(): string {
    return (this.post?.author?.firstName || 'A').charAt(0).toUpperCase();
  }

  /** Build the full image URL */
  getImageUrl(imageUrl: string | null): string {
    if (!imageUrl) return '';
    if (imageUrl.startsWith('http')) return imageUrl;
    return `http://localhost:4000${imageUrl}`;
  }

  /** Normalize tags: handles stringified arrays like "[asc,sacas]" from the API */
  isWishlisted(): boolean {
    return this.post ? this.wishlist.has(this.post.slug) : false;
  }

  toggleWishlist(): void {
    if (this.post) this.wishlist.toggle(this.post);
  }

  get cleanTags(): string[] {
    if (!this.post?.tags?.length) return [];
    const flat: string[] = [];
    for (const tag of this.post.tags) {
      const t = String(tag).trim();
      if (t.startsWith('[') && t.endsWith(']')) {
        const inner = t.slice(1, -1);
        inner.split(',').forEach((s) => {
          const clean = s.trim().replace(/['"]/g, '');
          if (clean) flat.push(clean);
        });
      } else if (t.includes(',')) {
        t.split(',').forEach((s) => {
          const clean = s.trim().replace(/['"]/g, '');
          if (clean) flat.push(clean);
        });
      } else if (t) {
        flat.push(t);
      }
    }
    return flat;
  }
}
