import { HttpStatus, Injectable } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import { AppException } from '../common/exceptions/app.exception.js';
import { Prisma } from '../persistence/generated/prisma/client.js';
import { PrismaService } from '../persistence/prisma.service.js';
import type { RegisterDto } from './dto/register.dto.js';

/** The fields a user is exposed with; never includes the password hash. */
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

export type UserResponse = Prisma.UserGetPayload<{ select: typeof userSelect }>;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async register(dto: RegisterDto): Promise<UserResponse> {
    const passwordHash = await this.passwordHasher.hash(dto.password);

    try {
      // Insert and let the unique index reject a taken email:
      // a lookup first would race with a concurrent sign-up.
      return await this.prisma.user.create({
        data: { email: dto.email, passwordHash },
        select: userSelect,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new AppException(
          HttpStatus.CONFLICT,
          'EMAIL_ALREADY_REGISTERED',
          'Email is already registered',
        );
      }
      throw error;
    }
  }
}
