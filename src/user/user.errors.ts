import { DomainError } from '../common/error/domain.error.js';

export class EmailAlreadyExistsError extends DomainError {
  readonly code = 'EMAIL_ALREADY_EXISTS';

  constructor(options?: ErrorOptions) {
    super('Email already exists', options);
  }
}

// Also for an id that isn't a UUID: no user can have one, and the client
// shows the same "profile not found" page either way.
export class UserNotFoundError extends DomainError {
  readonly code = 'USER_NOT_FOUND';

  constructor(options?: ErrorOptions) {
    super('User not found', options);
  }
}
