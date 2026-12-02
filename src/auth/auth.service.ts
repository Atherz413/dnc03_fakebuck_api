import { Injectable } from '@nestjs/common';
import { HashingService } from '../hashing/hashing.service.js';
import { TokenService } from '../token/token.service.js';
import type { AccessToken } from '../token/types/access-token.type.js';
import type { User } from '../users/types/user.type.js';
import { UsersService } from '../users/users.service.js';
import type { LoginDto } from './dto/login.dto.js';
import type { RegisterDto } from './dto/register.dto.js';
import { InvalidCredentialsError } from './errors/invalid-credentials.error.js';
import type { LoginResult } from './types/login-result.type.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly hashingService: HashingService,
    private readonly tokenService: TokenService,
  ) {}

  register(dto: RegisterDto): Promise<User> {
    return this.usersService.create({
      email: dto.email,
      password: dto.password,
    });
  }

  async login(dto: LoginDto): Promise<LoginResult> {
    const user: User = await this.verifyCredentials(dto.email, dto.password);
    const token: AccessToken = await this.tokenService.issueAccessToken(
      user.id,
    );
    return { ...token, user };
  }

  /** The user whose email and password match; throws `InvalidCredentialsError` otherwise. */
  private async verifyCredentials(
    email: string,
    password: string,
  ): Promise<User> {
    const user: User | null = await this.usersService.findByEmail(email);

    // Checked even when no user has this email (against a dummy hash),
    // so an unknown email takes as long as a wrong password.
    const valid: boolean = await this.hashingService.verify(
      user?.passwordHash,
      password,
    );
    if (!valid || !user) {
      throw new InvalidCredentialsError();
    }
    return user;
  }
}
