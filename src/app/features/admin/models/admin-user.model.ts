export interface AdminUser {
  _id: string;
  firstName: string;
  email: string;
  role: string;
  balance: number;
  createdAt: string;
  updatedAt: string;
  __v?: number;
}

export interface UsersListResponse {
  message: string;
  count: number;
  users: AdminUser[];
}

export interface PatchUserResponse {
  message?: string;
  user?: AdminUser;
}
