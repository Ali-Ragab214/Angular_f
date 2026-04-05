/** Snapshot stored locally so the wishlist renders without refetching each post. */
export interface WishlistItem {
  slug: string;
  title: string;
  description?: string | null;
  imageUrl: string | null;
  authorFirstName?: string | null;
  createdAt: string;
  addedAt: string;
}
