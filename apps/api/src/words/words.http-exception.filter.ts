import { Catch, type ArgumentsHost, type ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import type { ApiErrorDetail, ApiErrorResponse } from '@lexnet/shared-types';
import type { FastifyReply, FastifyRequest } from 'fastify';

type HttpExceptionBody = {
  errorCode?: string;
  message?: string | string[];
  details?: ApiErrorDetail[];
};

@Catch()
export class WordsHttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const http = host.switchToHttp();
    const response = http.getResponse<FastifyReply>();
    const request = http.getRequest<FastifyRequest>();

    const statusCode = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const responseBody = exception instanceof HttpException ? (exception.getResponse() as HttpExceptionBody | string) : null;

    const body: ApiErrorResponse = {
      statusCode,
      errorCode: this.resolveErrorCode(statusCode, responseBody),
      message: this.resolveMessage(responseBody, exception),
      details: this.resolveDetails(responseBody),
      path: request.url,
      timestamp: new Date().toISOString()
    };

    return response.status(statusCode).send(body);
  }

  private resolveErrorCode(statusCode: number, responseBody: HttpExceptionBody | string | null) {
    if (responseBody && typeof responseBody === 'object' && responseBody.errorCode) {
      return responseBody.errorCode;
    }

    switch (statusCode) {
      case HttpStatus.BAD_REQUEST:
        return 'BAD_REQUEST';
      case HttpStatus.NOT_FOUND:
        return 'NOT_FOUND';
      case HttpStatus.CONFLICT:
        return 'CONFLICT';
      default:
        return 'INTERNAL_SERVER_ERROR';
    }
  }

  private resolveMessage(responseBody: HttpExceptionBody | string | null, exception: unknown) {
    if (typeof responseBody === 'string') {
      return responseBody;
    }

    if (responseBody?.message) {
      return Array.isArray(responseBody.message) ? responseBody.message.join('; ') : responseBody.message;
    }

    if (exception instanceof Error) {
      return exception.message;
    }

    return 'Unexpected server error';
  }

  private resolveDetails(responseBody: HttpExceptionBody | string | null) {
    if (!responseBody || typeof responseBody === 'string') {
      return undefined;
    }

    return responseBody.details;
  }
}
