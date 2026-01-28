import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Favorite } from '../../database/entities/favorite.entity';
import { Entry } from '../../database/entities/entry.entity';

@Injectable()
export class FavoriteService {
  constructor(
    @InjectRepository(Favorite)
    private favoriteRepository: Repository<Favorite>,
    @InjectRepository(Entry)
    private entryRepository: Repository<Entry>,
  ) {}

  async addFavorite(entryId: number, userId: number) {
    const entry = await this.entryRepository.findOne({ where: { id: entryId } });
    if (!entry) {
      throw new NotFoundException('条目不存在');
    }

    const existing = await this.favoriteRepository.findOne({
      where: { entryId, userId },
    });

    if (existing) {
      throw new ConflictException('已经收藏过了');
    }

    const favorite = this.favoriteRepository.create({
      entryId,
      userId,
    });
    await this.favoriteRepository.save(favorite);

    // Update entry favorite count
    await this.entryRepository.increment({ id: entryId }, 'favoriteCount', 1);

    return { favorited: true, favoriteCount: entry.favoriteCount + 1 };
  }

  async removeFavorite(entryId: number, userId: number) {
    const favorite = await this.favoriteRepository.findOne({
      where: { entryId, userId },
    });

    if (!favorite) {
      throw new NotFoundException('未找到收藏记录');
    }

    await this.favoriteRepository.remove(favorite);

    // Update entry favorite count
    await this.entryRepository.decrement({ id: entryId }, 'favoriteCount', 1);

    const entry = await this.entryRepository.findOne({ where: { id: entryId } });

    return { favorited: false, favoriteCount: entry?.favoriteCount || 0 };
  }

  async checkFavorite(entryId: number, userId: number): Promise<boolean> {
    const favorite = await this.favoriteRepository.findOne({
      where: { entryId, userId },
    });
    return !!favorite;
  }
}
