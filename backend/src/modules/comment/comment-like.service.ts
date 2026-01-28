import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CommentLike } from '../../database/entities/comment-like.entity';
import { Comment } from '../../database/entities/comment.entity';

@Injectable()
export class CommentLikeService {
  constructor(
    @InjectRepository(CommentLike)
    private commentLikeRepository: Repository<CommentLike>,
    @InjectRepository(Comment)
    private commentRepository: Repository<Comment>,
  ) {}

  async likeComment(commentId: number, userId: number) {
    const comment = await this.commentRepository.findOne({
      where: { id: commentId },
    });

    if (!comment) {
      throw new NotFoundException('评论不存在');
    }

    const existingLike = await this.commentLikeRepository.findOne({
      where: { commentId, userId },
    });

    if (existingLike) {
      throw new ConflictException('已经点赞过了');
    }

    const like = this.commentLikeRepository.create({
      commentId,
      userId,
    });

    await this.commentLikeRepository.save(like);
    await this.commentRepository.increment({ id: commentId }, 'likeCount', 1);

    return { likeCount: comment.likeCount + 1, userLiked: true };
  }

  async unlikeComment(commentId: number, userId: number) {
    const comment = await this.commentRepository.findOne({
      where: { id: commentId },
    });

    if (!comment) {
      throw new NotFoundException('评论不存在');
    }

    const like = await this.commentLikeRepository.findOne({
      where: { commentId, userId },
    });

    if (!like) {
      throw new NotFoundException('未找到点赞记录');
    }

    await this.commentLikeRepository.remove(like);
    await this.commentRepository.decrement({ id: commentId }, 'likeCount', 1);

    return { likeCount: Math.max(0, comment.likeCount - 1), userLiked: false };
  }

  async checkUserLiked(commentId: number, userId: number): Promise<boolean> {
    const like = await this.commentLikeRepository.findOne({
      where: { commentId, userId },
    });
    return !!like;
  }

  async getUserLikedComments(commentIds: number[], userId: number): Promise<Set<number>> {
    const likes = await this.commentLikeRepository.find({
      where: commentIds.map(id => ({ commentId: id, userId })),
    });
    return new Set(likes.map(like => like.commentId));
  }
}
