import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';
import { DomainError } from '../errors/domain.error.js';
import { AppException, type ErrorBody } from '../exceptions/app.exception.js';
import { domainErrorStatus } from './domain-error-status.js';

/**
 * Renders every error as `{ error: { code, message, details? } }`.
 */
@Catch()
export class HttpErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpErrorFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    const [status, body] = this.toResponse(exception);
    res.status(status).json(body);
  }

  private toResponse(exception: unknown): [number, ErrorBody] {
    if (exception instanceof DomainError) {
      const { code, message } = exception;
      return [
        domainErrorStatus[code] ?? HttpStatus.BAD_REQUEST,
        { error: { code, message } },
      ];
    }

    if (exception instanceof AppException) {
      const { code, message, details } = exception;
      return [
        exception.getStatus(),
        { error: { code, message, ...(details && { details }) } },
      ];
    }

    if (exception instanceof HttpException) {
      const status = exception.getStatus();

      // body-parser rejected the body; Nest wraps its SyntaxError in a 400.
      if (
        status === HttpStatus.BAD_REQUEST &&
        exception.cause instanceof SyntaxError
      ) {
        return [
          status,
          {
            error: {
              code: 'INVALID_JSON',
              message: 'Request body is not valid JSON',
            },
          },
        ];
      }

      if (status < 500) {
        return [
          status,
          {
            error: {
              code: HttpStatus[status] ?? 'HTTP_ERROR',
              message: this.messageOf(exception),
            },
          },
        ];
      }
    }

    this.logger.error(exception);
    return [
      HttpStatus.INTERNAL_SERVER_ERROR,
      { error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } },
    ];
  }

  private messageOf(exception: HttpException): string {
    const body = exception.getResponse();
    if (typeof body === 'string') return body;
    const message = (body as { message?: string | string[] }).message;
    return [message ?? exception.message].flat().join('; ');
  }
}
