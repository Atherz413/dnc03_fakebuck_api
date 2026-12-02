import { DomainError } from '../../common/errors/domain.error.js';

/** The access token is malformed, wrongly signed or expired; deliberately doesn't say which. */
export class InvalidAccessTokenError extends DomainError {
  readonly code = 'INVALID_ACCESS_TOKEN';

  constructor() {
    super('Access token is invalid or expired');
  }
}
