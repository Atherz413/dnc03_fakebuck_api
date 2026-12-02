import type { User } from '../types/user.type.js';

/** A user as sent in a response. Never includes the password hash. */
export interface UserResponseDto {
  id: string;
  email: string;
  displayName: string | null;
  bio: string | null;
  profileImageUrl: string | null;
  coverImageUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Copies only the allowed fields, one by one. Don't spread `user`:
 * a column added later (a hash, a token) would then leak by default.
 */
export function toUserResponse(user: User): UserResponseDto {
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    bio: user.bio,
    profileImageUrl: user.profileImageUrl,
    coverImageUrl: user.coverImageUrl,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}
