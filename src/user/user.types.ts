export interface User {
  id: string;
  email: string;
  displayName: string | null;
  bio: string | null;
  profileImageUrl: string | null;
  coverImageUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}

// What anyone signed in may see of a user: no email, since the profile may be
// someone else's.
export type UserProfile = Pick<
  User,
  | 'id'
  | 'displayName'
  | 'bio'
  | 'profileImageUrl'
  | 'coverImageUrl'
  | 'createdAt'
>;

export interface UserCredentials extends User {
  passwordHash: string;
}

export interface CreateUserData {
  email: string;
  passwordHash: string;
}
