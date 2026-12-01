import {
  Catch,
  HttpException,
  HttpStatus,
  Logger,
  type ArgumentsHost,
  type ExceptionFilter,
} from '@nestjs/common';
import type { Response } from 'express';

interface ErrorBody {
  code: string;
  message: string;
  details?: unknown[];
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    const status: number =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    if (status >= 500) {
      this.logger.error(exception);
    }

    // The response has already started, so its status and body can't change.
    if (res.headersSent) {
      res.end();
      return;
    }

    res.status(status).json({ error: this.toErrorBody(exception, status) });
  }

  private toErrorBody(exception: unknown, status: number): ErrorBody {
    if (!(exception instanceof HttpException)) {
      return {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Internal server error',
      };
    }

    if (this.isInvalidJson(exception)) {
      return {
        code: 'INVALID_JSON',
        message: 'Request body is not valid JSON',
      };
    }

    const response = exception.getResponse();
    const { code, details } = (
      typeof response === 'object' ? response : {}
    ) as Partial<ErrorBody>;

    return {
      // Without an explicit code, use the status name, e.g. 404 -> NOT_FOUND.
      code: code ?? HttpStatus[status] ?? 'HTTP_ERROR',
      message: exception.message,
      ...(details && { details }),
    };
  }

  // Nest keeps the body parser's original error as the exception's cause.
  private isInvalidJson(exception: HttpException): boolean {
    const cause = exception.cause as { type?: unknown } | undefined;
    return cause?.type === 'entity.parse.failed';
  }
}
