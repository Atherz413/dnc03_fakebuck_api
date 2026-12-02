import type { AccessToken } from '../../token/types/access-token.type.js';

/** The access token only. */
export interface LoginResponseDto {
  accessToken: string;
}

export function toLoginResponse(token: AccessToken): LoginResponseDto {
  return { accessToken: token.accessToken };
}
