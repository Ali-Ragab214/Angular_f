/** When the API populates `author` (e.g. Mongoose populate) */
export interface CommentAuthor {
  _id?: string;
  id?: string;
  firstName?: string;
  email?: string;
}

export interface Comment {
  _id: string;
  content: string;
  /** ObjectId string, or populated user */
  author: string | CommentAuthor;
  post: string;
  createdAt: string;
  updatedAt: string;
}

export interface CommentsListResponse {
  message: string;
  count: number;
  comments: Comment[];
}
