import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CommentController } from './comment.controller';
import { CommentService } from './comment.service';
import { CommentLikeService } from './comment-like.service';
import { Comment } from '../../database/entities/comment.entity';
import { CommentLike } from '../../database/entities/comment-like.entity';
import { Entry } from '../../database/entities/entry.entity';
import { User } from '../../database/entities/user.entity';
import { Notification } from '../../database/entities/notification.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Comment, CommentLike, Entry, User, Notification])],
  controllers: [CommentController],
  providers: [CommentService, CommentLikeService],
  exports: [CommentService],
})
export class CommentModule {}
