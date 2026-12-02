import { DomainError } from '../../common/errors/domain.error.js';

/** Unknown email or wrong password; deliberately doesn't say which. */
export class InvalidCredentialsError extends DomainError {
  readonly code = 'INVALID_CREDENTIALS';

  constructor() {
    super('Email or password is incorrect');
  }
}
