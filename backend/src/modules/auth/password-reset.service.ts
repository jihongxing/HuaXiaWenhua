import { Injectable, Inject, HttpException, HttpStatus } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';

@Injectable()
export class PasswordResetService {
  private readonly RESET_TOKEN_PREFIX = 'reset_token:';
  private readonly RESET_TOKEN_TTL = 30 * 60 * 1000; // 30分钟

  constructor(
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  async createResetToken(phone: string): Promise<string> {
    const { v4: uuidv4 } = await import('uuid');
    const token = uuidv4();
    const key = `${this.RESET_TOKEN_PREFIX}${token}`;
    
    await this.cacheManager.set(key, phone, this.RESET_TOKEN_TTL);
    
    return token;
  }

  async validateResetToken(token: string): Promise<string | null> {
    const key = `${this.RESET_TOKEN_PREFIX}${token}`;
    const phone = await this.cacheManager.get<string>(key);
    
    return phone || null;
  }

  async consumeResetToken(token: string): Promise<string | null> {
    const phone = await this.validateResetToken(token);
    
    if (phone) {
      const key = `${this.RESET_TOKEN_PREFIX}${token}`;
      await this.cacheManager.del(key);
    }
    
    return phone;
  }
}
