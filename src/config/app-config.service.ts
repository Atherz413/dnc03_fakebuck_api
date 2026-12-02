import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Env } from './env.schema.js';

export interface DatabaseConfig {
  readonly url: string;
}

export interface JwtConfig {
  readonly secret: string;
  /** Access token lifetime, in seconds. */
  readonly expiresIn: number;
}

@Injectable()
export class AppConfigService {
  constructor(private readonly configService: ConfigService<Env, true>) {}

  get jwt(): JwtConfig {
    return {
      secret: this.configService.get('JWT_SECRET', { infer: true }),
      expiresIn: this.configService.get('JWT_EXPIRES_IN', { infer: true }),
    };
  }

  get database(): DatabaseConfig {
    return {
      url: this.configService.get('DATABASE_URL', { infer: true }),
    };
  }
}
