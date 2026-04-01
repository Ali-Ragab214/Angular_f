import { PostAuthor } from './postAuthor.model';

export interface Post {
  _id: string;
  title: string;
  content: string;
  slug: string;
  tags: string[];
  author: PostAuthor | null;
  published: boolean;
  image: string | null;
  createdAt: string;
  updatedAt: string;
}
