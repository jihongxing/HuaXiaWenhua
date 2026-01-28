import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Entry } from '../../database/entities/entry.entity';
import { Participation } from '../../database/entities/participation.entity';
import { EntryRevision } from '../../database/entities/entry-revision.entity';
import { Media } from '../../database/entities/media.entity';
import { Comment } from '../../database/entities/comment.entity';
import { HeritageAlgorithmService } from './heritage-algorithm.service';
import { ParticipationService } from './participation.service';
import { ParticipationController } from './participation.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Entry,
      Participation,
      EntryRevision,
      Media,
      Comment,
    ]),
  ],
  controllers: [ParticipationController],
  providers: [HeritageAlgorithmService, ParticipationService],
  exports: [HeritageAlgorithmService, ParticipationService],
})
export class HeritageModule {}
