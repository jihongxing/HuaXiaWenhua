import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { Entry } from '../../database/entities/entry.entity';
import { EntryRevision } from '../../database/entities/entry-revision.entity';
import { User } from '../../database/entities/user.entity';
import { Report } from '../../database/entities/report.entity';
import { Comment } from '../../database/entities/comment.entity';
import { Notification } from '../../database/entities/notification.entity';
import { AdminLog } from '../../database/entities/admin-log.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Entry,
      EntryRevision,
      User,
      Report,
      Comment,
      Notification,
      AdminLog,
    ]),
  ],
  controllers: [AdminController],
  providers: [AdminService],
  exports: [AdminService],
})
export class AdminModule {}
