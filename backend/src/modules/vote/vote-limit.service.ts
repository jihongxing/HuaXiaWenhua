import { Injectable, Inject, HttpException, HttpStatus } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';

@Injectable()
export class VoteLimitService {
  private readonly VOTE_CHANGE_PREFIX = 'vote_change:';
  private readonly MAX_CHANGES = 3; // 最多切换3次
  private readonly WINDOW_MS = 24 * 60 * 60 * 1000; // 24小时

  constructor(
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  async checkVoteChangeLimit(userId: number, entryId: number): Promise<void> {
    const key = `${this.VOTE_CHANGE_PREFIX}${userId}:${entryId}`;
    const count = await this.cacheManager.get<number>(key) || 0;

    if (count >= this.MAX_CHANGES) {
      throw new HttpException('投票切换次数已达上限，请24小时后再试', HttpStatus.TOO_MANY_REQUESTS);
    }

    await this.cacheManager.set(key, count + 1, this.WINDOW_MS);
  }
}
