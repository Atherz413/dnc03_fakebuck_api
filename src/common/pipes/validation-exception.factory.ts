import {
  HttpStatus,
  type StandardSchemaValidationPipeOptions,
} from '@nestjs/common';
import { AppException, type ErrorDetail } from '../exceptions/app.exception.js';

type Issues = Parameters<
  NonNullable<StandardSchemaValidationPipeOptions['exceptionFactory']>
>[0];
type Issue = Issues[number];

function toField(path: Issue['path']): string {
  return (path ?? [])
    .map((segment) =>
      typeof segment === 'object' ? String(segment.key) : String(segment),
    )
    .join('.');
}

/**
 * Turns schema issues into a `VALIDATION_ERROR`.
 * Issues about a field go to `details`; an issue about the body itself
 * (missing, or not an object) becomes the message, with no `details`.
 */
export function validationExceptionFactory(issues: Issues): AppException {
  const details: ErrorDetail[] = [];
  let rootMessage: string | undefined;

  for (const issue of issues) {
    const field = toField(issue.path);
    if (field === '') {
      rootMessage ??= issue.message;
    } else {
      details.push({ field, message: issue.message });
    }
  }

  if (rootMessage !== undefined && details.length === 0) {
    return new AppException(
      HttpStatus.BAD_REQUEST,
      'VALIDATION_ERROR',
      rootMessage,
    );
  }

  return new AppException(
    HttpStatus.BAD_REQUEST,
    'VALIDATION_ERROR',
    'Validation failed',
    details,
  );
}
