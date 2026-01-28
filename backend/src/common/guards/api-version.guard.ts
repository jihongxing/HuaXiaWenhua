import { Injectable, CanActivate, ExecutionContext, BadRequestException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { API_VERSION_KEY } from '../decorators/api-version.decorator';

@Injectable()
export class ApiVersionGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredVersion = this.reflector.getAllAndOverride<string>(API_VERSION_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredVersion) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const clientVersion = request.headers['api-version'] || 'v1';

    if (clientVersion !== requiredVersion) {
      throw new BadRequestException(
        `API version mismatch. Required: ${requiredVersion}, Provided: ${clientVersion}`,
      );
    }

    return true;
  }
}
