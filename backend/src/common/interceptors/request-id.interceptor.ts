import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class RequestIdInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const requestId = request.headers['x-request-id'] || uuidv4();
    
    request.requestId = requestId;
    
    const response = context.switchToHttp().getResponse();
    response.setHeader('X-Request-ID', requestId);

    const now = Date.now();
    return next.handle().pipe(
      tap(() => {
        const duration = Date.now() - now;
        if (duration > 1000) {
          console.warn(`Slow request [${requestId}]: ${request.method} ${request.url} - ${duration}ms`);
        }
      }),
    );
  }
}
