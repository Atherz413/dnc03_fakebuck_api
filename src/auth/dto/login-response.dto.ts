import type { AccessToken } from '../../token/types/access-token.type.js';
import {
  toUserResponse,
  type UserResponseDto,
} from '../../users/dto/user-response.dto.js';
import type { LoginResult } from '../types/login-result.type.js';

export interface LoginResponseDto extends AccessToken {
  user: UserResponseDto;
}

export function toLoginResponse(result: LoginResult): LoginResponseDto {
  return {
    accessToken: result.accessToken,
    tokenType: result.tokenType,
    expiresIn: result.expiresIn,
    user: toUserResponse(result.user),
  };
}
