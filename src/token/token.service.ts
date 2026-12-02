import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AppConfigService } from '../config/app-config.service.js';
import type { AccessToken } from './types/access-token.type.js';

/** Issues access tokens. Callers never see the JWT library or the secret. */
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
}
