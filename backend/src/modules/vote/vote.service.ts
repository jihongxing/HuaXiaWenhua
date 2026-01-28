import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Vote } from '../../database/entities/vote.entity';
import { Entry } from '../../database/entities/entry.entity';
import { VoteLimitService } from './vote-limit.service';

@Injectable()
export class VoteService {
  constructor(
    @InjectRepository(Vote)
    private voteRepository: Repository<Vote>,
    @InjectRepository(Entry)
    private entryRepository: Repository<Entry>,
    private voteLimitService: VoteLimitService,
  ) {}

  async vote(entryId: number, userId: number, voteType: 1 | -1) {
    const entry = await this.entryRepository.findOne({ where: { id: entryId } });
    if (!entry) {
      throw new NotFoundException('条目不存在');
    }

    const existingVote = await this.voteRepository.findOne({
      where: { entryId, userId },
    });

    if (existingVote) {
      if (existingVote.voteType === voteType) {
        throw new ConflictException('已经投过票了');
      }
      // 检查切换限制
      await this.voteLimitService.checkVoteChangeLimit(userId, entryId);
      
      existingVote.voteType = voteType;
      await this.voteRepository.save(existingVote);
    } else {
      const vote = this.voteRepository.create({
        entryId,
        userId,
        voteType,
      });
      await this.voteRepository.save(vote);
    }

    await this.updateEntryVoteStats(entryId);
    return this.getVoteStats(entryId, userId);
  }

  async cancelVote(entryId: number, userId: number) {
    const vote = await this.voteRepository.findOne({
      where: { entryId, userId },
    });

    if (!vote) {
      throw new NotFoundException('未找到投票记录');
    }

    await this.voteRepository.remove(vote);
    await this.updateEntryVoteStats(entryId);
    return this.getVoteStats(entryId, userId);
  }

  async getVoteStats(entryId: number, userId?: number) {
    const entry = await this.entryRepository.findOne({
      where: { id: entryId },
      select: ['upvoteCount', 'downvoteCount', 'approvalRate'],
    });

    if (!entry) {
      throw new NotFoundException('条目不存在');
    }

    let userVote: number | null = null;
    if (userId) {
      const vote = await this.voteRepository.findOne({
        where: { entryId, userId },
      });
      userVote = vote?.voteType ?? null;
    }

    return {
      upvoteCount: entry.upvoteCount,
      downvoteCount: entry.downvoteCount,
      approvalRate: entry.approvalRate,
      userVote,
    };
  }

  private async updateEntryVoteStats(entryId: number) {
    const stats = await this.voteRepository
      .createQueryBuilder('vote')
      .select('SUM(CASE WHEN vote.voteType = 1 THEN 1 ELSE 0 END)', 'upvotes')
      .addSelect('SUM(CASE WHEN vote.voteType = -1 THEN 1 ELSE 0 END)', 'downvotes')
      .where('vote.entryId = :entryId', { entryId })
      .getRawOne();

    const upvotes = parseInt(stats.upvotes) || 0;
    const downvotes = parseInt(stats.downvotes) || 0;
    const total = upvotes + downvotes;
    const approvalRate = total > 0 ? (upvotes / total) * 100 : 0;

    await this.entryRepository.update(entryId, {
      upvoteCount: upvotes,
      downvoteCount: downvotes,
      approvalRate: Math.round(approvalRate * 100) / 100,
    });
  }
}
