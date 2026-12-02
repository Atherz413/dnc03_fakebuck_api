import { Injectable } from '@nestjs/common';
import { isUniqueViolation } from '../persistence/prisma-errors.js';
import { PrismaService } from '../persistence/prisma.service.js';
import { EmailAlreadyRegisteredError } from './errors/email-already-registered.error.js';
import type { User } from './types/user.type.js';

/** All queries on the `users` table. */
@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: { email: string; passwordHash: string }): Promise<User> {
    try {
      // Insert and let the unique index reject a taken email:
      // a lookup first would race with a concurrent sign-up.
      return await this.prisma.user.create({ data });
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new EmailAlreadyRegisteredError();
      }
      throw error;
    }
  }

  findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }
}
