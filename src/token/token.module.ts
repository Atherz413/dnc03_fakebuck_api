import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AppConfigModule } from '../config/app-config.module.js';
import { AppConfigService } from '../config/app-config.service.js';
import { JWT_ALGORITHM } from './token.constants.js';
import { TokenService } from './token.service.js';

@Module({
  imports: [
    AppConfigModule,
    JwtModule.registerAsync({
      imports: [AppConfigModule],
      inject: [AppConfigService],
      useFactory: (appConfig: AppConfigService) => ({
        secret: appConfig.jwt.secret,
        signOptions: {
          algorithm: JWT_ALGORITHM,
          expiresIn: appConfig.jwt.expiresIn,
        },
        verifyOptions: {
          algorithms: [JWT_ALGORITHM],
        },
      }),
    }),
  ],
  providers: [TokenService],
  exports: [TokenService],
})
export class TokenModule {}
