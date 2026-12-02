import {
  Injectable,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import type { Request } from 'express';
import { TokenService } from '../token/token.service.js';
import { UserService } from '../user/user.service.js';
import type { User } from '../user/user.types.js';
import { UnauthenticatedError } from './auth.errors.js';

export interface AuthenticatedRequest extends Request {
  user: User;
}

// Lets a request through only with a valid access token whose user still
// exists, and puts that user on request.user.
@Injectable()
export class AccessTokenGuard implements CanActivate {
  constructor(
    private readonly tokenService: TokenService,
    private readonly userService: UserService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = readBearerToken(request.headers.authorization);

    if (!token) {
      throw new UnauthenticatedError('Access token is missing');
    }

    const payload = await this.tokenService.verifyAccessToken(token);

    // Load the user on every request, so a deleted user is shut out at once
    // instead of when the token expires.
    const user = payload && (await this.userService.findById(payload.userId));

    if (!user) {
      throw new UnauthenticatedError('Access token is invalid or expired');
    }

    request.user = user;
    return true;
  }
}

// "Bearer <token>"; the scheme is case-insensitive (RFC 7235).
function readBearerToken(header: string | undefined): string | null {
  const [scheme, token, ...rest] = header?.split(' ') ?? [];

  if (scheme?.toLowerCase() !== 'bearer' || !token || rest.length > 0) {
    return null;
  }

  return token;
}
