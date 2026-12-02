import { HttpStatus } from '@nestjs/common';

/**
 * The HTTP status for each `DomainError` code.
 * A code missing here is answered with `400 Bad Request`.
 */
export const domainErrorStatus: Readonly<Record<string, HttpStatus>> = {
  EMAIL_ALREADY_REGISTERED: HttpStatus.CONFLICT,
  INVALID_CREDENTIALS: HttpStatus.UNAUTHORIZED,
  INVALID_ACCESS_TOKEN: HttpStatus.UNAUTHORIZED,
};
