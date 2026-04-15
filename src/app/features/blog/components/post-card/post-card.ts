import { Component, inject, Input } from '@angular/core';
import { Post } from '../../models/post.model';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { WishlistService } from '../../services/wishlist.service';

@Component({
  selector: 'app-post-card',
  imports: [CommonModule, RouterLink],
  templateUrl: './post-card.html',
  styleUrl: './post-card.css',
})
export class PostCard {
  @Input() post!: Post;

  readonly wishlist = inject(WishlistService);

  toggleFavorite(ev: Event): void {
    ev.preventDefault();
    ev.stopPropagation();
    this.wishlist.toggle(this.post);
  }

  isFavorite(): boolean {
    return this.wishlist.has(this.post.slug);
  }

  get imageUrl(): string {
    if (!this.post?.imageUrl) {
      return 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=400&h=300&fit=crop';
    }
    // If it's already a full URL (http/https), use it as-is
    if (this.post.imageUrl.startsWith('http')) {
      return this.post.imageUrl;
    }
    // Otherwise prepend the API base URL
    return `http://localhost:4000${this.post.imageUrl}`;
  }

  get readTime(): number {
    return Math.max(1, Math.ceil(this.post.content.split(' ').length / 200));
  }

  get initials(): string {
    return (this.post.author?.firstName || 'A').charAt(0).toUpperCase();
  }

  /** API `description`, or a single-line excerpt from body (card uses 2-line clamp) */
  get descriptionPreview(): string {
    const d = this.post?.description?.trim();
    if (d) return d;
    return this.excerptFromContent(this.post?.content ?? '');
  }

  private excerptFromContent(content: string): string {
    const oneLine = content.replace(/\s+/g, ' ').trim();
    if (!oneLine) return '';
    return oneLine.length > 280 ? oneLine.slice(0, 277).trimEnd() + '…' : oneLine;
  }

  /** Normalize tags: handles stringified arrays like "[asc,sacas]" from the API */
  get cleanTags(): string[] {
    if (!this.post?.tags?.length) return [];
    const flat: string[] = [];
    for (const tag of this.post.tags) {
      const t = String(tag).trim();
      // Looks like a JSON/bracketed array string
      if (t.startsWith('[') && t.endsWith(']')) {
        const inner = t.slice(1, -1);
        inner.split(',').forEach((s) => {
          const clean = s.trim().replace(/['"]/g, '');
          if (clean) flat.push(clean);
        });
      } else if (t.includes(',')) {
        // Comma-separated string without brackets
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

  get firstTag(): string {
    return this.cleanTags[0] ?? '';
  }
}
