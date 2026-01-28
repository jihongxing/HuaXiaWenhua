import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { Comment } from '../../database/entities/comment.entity';
import { Entry } from '../../database/entities/entry.entity';
import { User, UserRole } from '../../database/entities/user.entity';
import { Notification, NotificationType } from '../../database/entities/notification.entity';
import { CommentLikeService } from './comment-like.service';
import { CreateCommentDto, QueryCommentDto, CommentSortBy } from './dto';

@Injectable()
export class CommentService {
  constructor(
    @InjectRepository(Comment)
    private commentRepository: Repository<Comment>,
    @InjectRepository(Entry)
    private entryRepository: Repository<Entry>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Notification)
    private notificationRepository: Repository<Notification>,
    private commentLikeService: CommentLikeService,
  ) {}

  async getComments(entryId: number, query: QueryCommentDto, userId?: number) {
    const { sortBy = CommentSortBy.NEWEST, page = 1, pageSize = 20 } = query;

    const qb = this.commentRepository
      .createQueryBuilder('comment')
      .where('comment.entryId = :entryId', { entryId })
      .andWhere('comment.parentId IS NULL')
      .andWhere('comment.isDeleted = false')
      .leftJoinAndSelect('comment.user', 'user')
      .leftJoinAndSelect('comment.replyToUser', 'replyToUser');

    if (sortBy === CommentSortBy.HOT) {
      qb.orderBy('comment.likeCount', 'DESC');
    } else {
      qb.orderBy('comment.createdAt', 'DESC');
    }

    const [comments, total] = await qb
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    const commentIds = comments.map(c => c.id);
    
    // 批量查询所有回复（优化N+1）
    const allReplies = commentIds.length > 0 
      ? await this.commentRepository
          .createQueryBuilder('reply')
          .where('reply.parentId IN (:...parentIds)', { parentIds: commentIds })
          .andWhere('reply.isDeleted = false')
          .leftJoinAndSelect('reply.user', 'user')
          .leftJoinAndSelect('reply.replyToUser', 'replyToUser')
          .orderBy('reply.createdAt', 'ASC')
          .getMany()
      : [];

    // 批量查询回复数量
    const replyCounts = commentIds.length > 0
      ? await this.commentRepository
          .createQueryBuilder('reply')
          .select('reply.parentId', 'parentId')
          .addSelect('COUNT(*)', 'count')
          .where('reply.parentId IN (:...parentIds)', { parentIds: commentIds })
          .andWhere('reply.isDeleted = false')
          .groupBy('reply.parentId')
          .getRawMany()
      : [];

    const replyCountMap = new Map(
      replyCounts.map(r => [r.parentId, parseInt(r.count)])
    );

    // 批量查询用户点赞状态
    let userLikedSet = new Set<number>();
    if (userId && commentIds.length > 0) {
      userLikedSet = await this.commentLikeService.getUserLikedComments(commentIds, userId);
    }

    // 组装数据
    const commentsWithReplies = comments.map(comment => {
      const replies = allReplies
        .filter(r => r.parentId === comment.id)
        .slice(0, 3)
        .map(r => this.formatComment(r));

      return {
        ...this.formatComment(comment),
        replies,
        replyCount: replyCountMap.get(comment.id) || 0,
        userLiked: userLikedSet.has(comment.id),
      };
    });

    return {
      list: commentsWithReplies,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    };
  }

  async createComment(entryId: number, dto: CreateCommentDto, userId: number) {
    const entry = await this.entryRepository.findOne({ where: { id: entryId } });
    if (!entry) {
      throw new NotFoundException('条目不存在');
    }

    // Validate parent comment if replying
    if (dto.parentId) {
      const parentComment = await this.commentRepository.findOne({
        where: { id: dto.parentId, entryId },
      });
      if (!parentComment) {
        throw new NotFoundException('父评论不存在');
      }
    }

    const comment = this.commentRepository.create({
      entryId,
      userId,
      content: dto.content,
      parentId: dto.parentId,
      replyToUserId: dto.replyToUserId,
    });

    await this.commentRepository.save(comment);

    // Update entry comment count
    await this.entryRepository.increment({ id: entryId }, 'commentCount', 1);

    // Create notification for reply
    if (dto.replyToUserId && dto.replyToUserId !== userId) {
      const user = await this.userRepository.findOne({ where: { id: userId } });
      await this.notificationRepository.save({
        userId: dto.replyToUserId,
        type: NotificationType.COMMENT_REPLY,
        title: '收到新回复',
        content: `${user?.nickname || '用户'} 回复了你的评论`,
        referenceType: 'comment',
        referenceId: comment.id,
      });
    }

    // Load user info
    const savedComment = await this.commentRepository.findOne({
      where: { id: comment.id },
      relations: ['user', 'replyToUser'],
    });

    return this.formatComment(savedComment!);
  }

  async deleteComment(commentId: number, userId: number) {
    const comment = await this.commentRepository.findOne({
      where: { id: commentId },
    });

    if (!comment) {
      throw new NotFoundException('评论不存在');
    }

    const user = await this.userRepository.findOne({ where: { id: userId } });
    const canDelete = comment.userId === userId || user?.role === UserRole.ADMIN;

    if (!canDelete) {
      throw new ForbiddenException('没有删除权限');
    }

    comment.isDeleted = true;
    await this.commentRepository.save(comment);

    // Update entry comment count
    await this.entryRepository.decrement({ id: comment.entryId }, 'commentCount', 1);

    return { message: '删除成功' };
  }

  async likeComment(commentId: number, userId: number) {
    return this.commentLikeService.likeComment(commentId, userId);
  }

  async unlikeComment(commentId: number, userId: number) {
    return this.commentLikeService.unlikeComment(commentId, userId);
  }

  private formatComment(comment: Comment) {
    return {
      id: comment.id,
      content: comment.content,
      user: comment.user ? {
        id: comment.user.id,
        nickname: comment.user.nickname,
        avatar: comment.user.avatarUrl,
        level: comment.user.level,
      } : null,
      replyToUser: comment.replyToUser ? {
        id: comment.replyToUser.id,
        nickname: comment.replyToUser.nickname,
      } : null,
      likeCount: comment.likeCount,
      isFeatured: comment.isFeatured,
      createdAt: comment.createdAt,
    };
  }
}
