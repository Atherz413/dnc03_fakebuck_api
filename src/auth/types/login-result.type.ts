import type { AccessToken } from '../../token/types/access-token.type.js';
import type { User } from '../../users/types/user.type.js';

/** What `AuthService.login()` returns; the controller maps it to `LoginResponseDto`. */
export interface LoginResult extends AccessToken {
  user: User;
}
