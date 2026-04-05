import { computed, Injectable, signal } from '@angular/core';
import { WishlistItem } from '../models/wishlist-item.model';
import { Post } from '../models/post.model';

const STORAGE_KEY = 'blogspace_wishlist_v1';

function isWishlistItem(x: unknown): x is WishlistItem {
  if (!x || typeof x !== 'object') return false;
  const o = x as Record<string, unknown>;
  return (
    typeof o['slug'] === 'string' &&
    typeof o['title'] === 'string' &&
    typeof o['createdAt'] === 'string'
  );
}

@Injectable({
  providedIn: 'root',
})
export class WishlistService {
  private readonly _items = signal<WishlistItem[]>(this.readStorage());
  readonly items = this._items.asReadonly();
  readonly count = computed(() => this._items().length);

  has(slug: string): boolean {
    return this._items().some((i) => i.slug === slug);
  }

  toggle(post: Post): void {
    this._items.update((list) => {
      const idx = list.findIndex((i) => i.slug === post.slug);
      if (idx >= 0) {
        return list.filter((_, i) => i !== idx);
      }
      return [this.snapshotFromPost(post), ...list];
    });
    this.persist();
  }

  remove(slug: string): void {
    this._items.update((list) => list.filter((i) => i.slug !== slug));
    this.persist();
  }

  clear(): void {
    this._items.set([]);
    this.persist();
  }

  private snapshotFromPost(post: Post): WishlistItem {
    return {
      slug: post.slug,
      title: post.title,
      description: post.description ?? null,
      imageUrl: post.imageUrl,
      authorFirstName: post.author?.firstName ?? null,
      createdAt: post.createdAt,
      addedAt: new Date().toISOString(),
    };
  }

  private readStorage(): WishlistItem[] {
    if (typeof localStorage === 'undefined') return [];
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as unknown;
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(isWishlistItem);
    } catch {
      return [];
    }
  }

  private persist(): void {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this._items()));
    } catch {
      /* ignore quota */
    }
  }
}
