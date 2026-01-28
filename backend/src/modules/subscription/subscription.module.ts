import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SubscriptionController } from './subscription.controller';
import { RssService } from './rss.service';
import { IcalService } from './ical.service';
import { LunarService } from './lunar.service';
import { Entry } from '../../database/entities/entry.entity';
import { Favorite } from '../../database/entities/favorite.entity';
import { SolarTerm } from '../../database/entities/solar-term.entity';
import { Category } from '../../database/entities/category.entity';
import { Region } from '../../database/entities/region.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Entry,
      Favorite,
      SolarTerm,
      Category,
      Region,
    ]),
  ],
  controllers: [SubscriptionController],
  providers: [RssService, IcalService, LunarService],
  exports: [RssService, IcalService, LunarService],
})
export class SubscriptionModule {}
