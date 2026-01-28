import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EntryController } from './entry.controller';
import { EntryService } from './entry.service';
import { EntryTransactionService } from './entry-transaction.service';
import { Entry } from '../../database/entities/entry.entity';
import { EntryRevision } from '../../database/entities/entry-revision.entity';
import { Vote } from '../../database/entities/vote.entity';
import { Favorite } from '../../database/entities/favorite.entity';
import { Media } from '../../database/entities/media.entity';
import { User } from '../../database/entities/user.entity';
import { BaseDataModule } from '../base-data/base-data.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Entry, EntryRevision, Vote, Favorite, Media, User]),
    BaseDataModule,
  ],
  controllers: [EntryController],
  providers: [EntryService, EntryTransactionService],
  exports: [EntryService, EntryTransactionService],
})
export class EntryModule {}
