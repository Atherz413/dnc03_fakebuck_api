import { Injectable } from '@nestjs/common';
import { z } from 'zod';
import { isUniqueConstraintError } from '../persistence/prisma-error.js';
import { PrismaService } from '../persistence/prisma.service.js';
import { EmailAlreadyExistsError } from './user.errors.js';
import type {
  CreateUserData,
  User,
  UserCredentials,
  UserProfile,
} from './user.types.js';

// Listed explicitly so passwordHash is never selected by default.
const userSelect = {
  id: true,
  email: true,
  displayName: true,
  bio: true,
  profileImageUrl: true,
  coverImageUrl: true,
  createdAt: true,
  updatedAt: true,
} as const;

const profileSelect = {
  id: true,
  displayName: true,
  bio: true,
  profileImageUrl: true,
  coverImageUrl: true,
  createdAt: true,
} as const;

// Any 8-4-4-4-12 hex string, in either case: the ids the uuid column accepts
// in that form. Not z.uuid(), which also checks the version and variant bits.
const uuidSchema = z.guid();

@Injectable()
export class UserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateUserData): Promise<User> {
    try {
      return await this.prisma.user.create({
        data: { email: data.email, passwordHash: data.passwordHash },
        select: userSelect,
      });
    } catch (error) {
      // Email is the only unique column here besides the generated id.
      if (isUniqueConstraintError(error)) {
        throw new EmailAlreadyExistsError({ cause: error });
      }
      throw error;
    }
  }

  findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { id },
      select: userSelect,
    });
  }

  // The id comes from a URL, so it may be anything. The id column is a
  // Postgres uuid: a non-UUID can't match a row, and querying with one fails
  // with an error (a 500) instead of finding nothing.
  async findProfileById(id: string): Promise<UserProfile | null> {
    if (!uuidSchema.safeParse(id).success) {
      return null;
    }

    return this.prisma.user.findUnique({
      where: { id },
      select: profileSelect,
    });
  }

  findCredentialsByEmail(email: string): Promise<UserCredentials | null> {
    return this.prisma.user.findUnique({
      where: { email },
      select: { ...userSelect, passwordHash: true },
    });
  }
}
