import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CacheModule } from '@nestjs/cache-manager';
import { VoteController } from './vote.controller';
import { VoteService } from './vote.service';
import { VoteLimitService } from './vote-limit.service';
import { Vote } from '../../database/entities/vote.entity';
import { Entry } from '../../database/entities/entry.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Vote, Entry]),
    CacheModule.register(),
  ],
  controllers: [VoteController],
  providers: [VoteService, VoteLimitService],
  exports: [VoteService],
})
export class VoteModule {}
