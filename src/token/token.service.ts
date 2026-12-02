import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AppConfigService } from '../config/app-config.service.js';
import { InvalidAccessTokenError } from './errors/invalid-access-token.error.js';
import type { AccessTokenPayload } from './types/access-token-payload.type.js';
import type { AccessToken } from './types/access-token.type.js';

/** Issues and verifies access tokens. Callers never see the JWT library or the secret. */
@Injectable()
export class TokenService {
  private readonly expiresIn: number;

  constructor(
    private readonly jwtService: JwtService,
    appConfig: AppConfigService,
  ) {
    this.expiresIn = appConfig.jwt.expiresIn;
  }

  async issueAccessToken(userId: string): Promise<AccessToken> {
    const accessToken: string = await this.jwtService.signAsync({
      sub: userId,
    });
    return { accessToken, tokenType: 'Bearer', expiresIn: this.expiresIn };
  }

  /**
   * Checks the signature, the algorithm and the expiry.
   * Throws `InvalidAccessTokenError` for any token that fails.
   */
  async verifyAccessToken(token: string): Promise<AccessTokenPayload> {
    let payload: { sub?: unknown };
    try {
      payload = await this.jwtService.verifyAsync<{ sub?: unknown }>(token);
    } catch {
      throw new InvalidAccessTokenError();
    }

    if (typeof payload.sub !== 'string' || payload.sub === '') {
      throw new InvalidAccessTokenError();
    }
    return { userId: payload.sub };
  }
}
