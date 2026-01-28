import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FavoriteController } from './favorite.controller';
import { FavoriteService } from './favorite.service';
import { Favorite } from '../../database/entities/favorite.entity';
import { Entry } from '../../database/entities/entry.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Favorite, Entry])],
  controllers: [FavoriteController],
  providers: [FavoriteService],
  exports: [FavoriteService],
})
export class FavoriteModule {}
