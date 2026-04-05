import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { WishlistService } from '../../services/wishlist.service';
import { WishlistItem } from '../../models/wishlist-item.model';

@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './wishlist.html',
  styleUrl: './wishlist.css',
})
export class Wishlist {
  readonly wishlist = inject(WishlistService);

  cardImageUrl(item: WishlistItem): string {
    if (!item.imageUrl) {
      return 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=600&h=400&fit=crop';
    }
    if (item.imageUrl.startsWith('http')) return item.imageUrl;
    return `http://localhost:4000${item.imageUrl}`;
  }

  initials(item: WishlistItem): string {
    return (item.authorFirstName || 'A').charAt(0).toUpperCase();
  }

  excerpt(item: WishlistItem): string {
    const d = item.description?.trim();
    if (d) return d.length > 160 ? d.slice(0, 157) + '…' : d;
    return 'Saved from BlogSpace — open to keep reading.';
  }

  remove(slug: string, ev: Event): void {
    ev.preventDefault();
    ev.stopPropagation();
    this.wishlist.remove(slug);
  }

  clearAll(): void {
    this.wishlist.clear();
  }
}
