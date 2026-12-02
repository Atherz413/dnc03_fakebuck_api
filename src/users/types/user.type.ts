/**
 * A user as the application sees it, password hash included.
 * Never send it as is: map it with `toUserResponse()` first.
 */
export interface User {
  id: string;
  email: string;
  passwordHash: string;
  displayName: string | null;
  bio: string | null;
  profileImageUrl: string | null;
  coverImageUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}
