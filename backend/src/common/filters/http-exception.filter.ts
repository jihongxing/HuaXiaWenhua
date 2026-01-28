import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let errors: any[] | undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      
      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (typeof exceptionResponse === 'object') {
        const res = exceptionResponse as any;
        message = res.message || message;
        errors = res.errors;
      }
    }

    this.logger.error(
      `${request.method} ${request.url} - ${status} - ${message}`,
      exception instanceof Error ? exception.stack : undefined,
    );

    const codeMap: Record<number, number> = {
      400: 40001,
      401: 40101,
      403: 40301,
      404: 40401,
      409: 40901,
      429: 42901,
      500: 50001,
    };

    const isProduction = process.env.NODE_ENV === 'production';
    const errorResponse: any = {
      code: codeMap[status] || status * 100 + 1,
      message: isProduction && status === 500 ? '服务器内部错误' : message,
      timestamp: new Date().toISOString(),
    };

    if (!isProduction) {
      errorResponse.path = request.url;
      if (errors) errorResponse.errors = errors;
    }

    response.status(status).json(errorResponse);
  }
}
