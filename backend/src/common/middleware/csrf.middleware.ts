import { Injectable, NestMiddleware } from '@nestjs/common';
import type { Request, Response, NextFunction } from 'express';

@Injectable()
export class CsrfMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    // CSRF保护已禁用 - 使用SameSite cookie策略代替
    // 如需启用，需要配置express-session
    next();
  }
}
