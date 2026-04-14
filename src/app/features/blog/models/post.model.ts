import { PostAuthor } from './postAuthor.model';

export interface Post {
  _id: string;
  /** Duplicate id some admin APIs return */
  id?: string;
  title: string;
  /** Short summary when provided by API; cards fall back to a content excerpt */
  description?: string | null;
  content: string;
  slug: string;
  tags: string[];
  author: PostAuthor | null;
  published: boolean;
  imageUrl: string | null;
  /** Stored filename when present (admin list) */
  image?: string | null;
  createdAt: string;
  updatedAt: string;
}
