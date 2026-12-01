import { Injectable } from '@nestjs/common';
import { Prisma } from '../persistence/generated/prisma/client.js';
import { isUniqueViolation } from '../persistence/prisma-errors.js';
import { PrismaService } from '../persistence/prisma.service.js';
import { EmailAlreadyRegisteredError } from './errors/email-already-registered.error.js';
import type { UserResponse } from './types/user-response.type.js';

/** Selects exactly the fields of `UserResponse`. */
const userSelect = {
  id: true,
  email: true,
  displayName: true,
  bio: true,
  profileImageUrl: true,
  coverImageUrl: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

/** All queries on the `users` table. The only place that sees `passwordHash`. */
@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: {
    email: string;
    passwordHash: string;
  }): Promise<UserResponse> {
    try {
      // Insert and let the unique index reject a taken email:
      // a lookup first would race with a concurrent sign-up.
      return await this.prisma.user.create({ data, select: userSelect });
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new EmailAlreadyRegisteredError();
      }
      throw error;
    }
  }
}
