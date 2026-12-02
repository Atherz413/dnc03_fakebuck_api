import { DomainError } from '../common/error/domain.error.js';

export class InvalidCredentialsError extends DomainError {
  readonly code = 'INVALID_CREDENTIALS';

  constructor(options?: ErrorOptions) {
    super('Invalid email or password', options);
  }
}
