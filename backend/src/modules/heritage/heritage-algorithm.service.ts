import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan } from 'typeorm';
import { Entry, HeritageStatus } from '../../database/entities/entry.entity';
import { Participation, ParticipationType } from '../../database/entities/participation.entity';
import { EntryRevision } from '../../database/entities/entry-revision.entity';
import { Media } from '../../database/entities/media.entity';
import { Comment } from '../../database/entities/comment.entity';

// 参与规模等级
export enum ParticipantScale {
  TINY = 'tiny',       // 极少数人知道
  SMALL = 'small',     // 小范围流传
  MEDIUM = 'medium',   // 中等规模
  LARGE = 'large',     // 大范围流传
  MASSIVE = 'massive', // 全国性/大规模
}

interface HeritageScore {
  heritageStatus: HeritageStatus;
  scale: ParticipantScale;
  duration: string;
  confidence: number;
  details: {
    activityScore: number;      // 活跃度得分
    participationScore: number; // 参与度得分
    spreadScore: number;        // 传播度得分
    recencyScore: number;       // 时效性得分
  };
}

@Injectable()
export class HeritageAlgorithmService {
  private readonly logger = new Logger(HeritageAlgorithmService.name);

  constructor(
    @InjectRepository(Entry)
    private entryRepository: Repository<Entry>,
    @InjectRepository(Participation)
    private participationRepository: Repository<Participation>,
    @InjectRepository(EntryRevision)
    private revisionRepository: Repository<EntryRevision>,
    @InjectRepository(Media)
    private mediaRepository: Repository<Media>,
    @InjectRepository(Comment)
    private commentRepository: Repository<Comment>,
  ) {}

  /**
   * 计算单个条目的传承状态
   */
  async computeHeritageStatus(entryId: number): Promise<HeritageScore> {
    const entry = await this.entryRepository.findOne({ where: { id: entryId } });
    if (!entry) {
      throw new Error(`Entry ${entryId} not found`);
    }

    const now = new Date();
    const oneYearAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
    const threeYearsAgo = new Date(now.getFullYear() - 3, now.getMonth(), now.getDate());

    // 1. 获取参与度数据
    const participations = await this.participationRepository.find({
      where: { entryId },
      relations: ['userProvince'],
    });

    const participatedCount = participations.filter(p => p.type === ParticipationType.PARTICIPATED).length;
    const witnessedCount = participations.filter(p => p.type === ParticipationType.WITNESSED).length;
    const heardCount = participations.filter(p => p.type === ParticipationType.HEARD).length;
    const totalParticipation = participatedCount + witnessedCount + heardCount;

    // 统计贡献者来自多少个省份
    const provinceIds = new Set(participations.map(p => p.userProvinceId).filter(Boolean));
    const contributorProvinceCount = provinceIds.size;

    // 最近参与年份
    const participationYears = participations.map(p => p.year).filter(Boolean);
    const latestParticipationYear = participationYears.length > 0 ? Math.max(...participationYears) : null;

    // 2. 获取编辑活跃度
    const recentEditCount = await this.revisionRepository.count({
      where: { entryId, createdAt: MoreThan(oneYearAgo) },
    });

    // 3. 获取媒体上传情况
    const recentMediaCount = await this.mediaRepository.count({
      where: { entryId, createdAt: MoreThan(oneYearAgo) },
    });

    // 4. 获取评论活跃度
    const recentCommentCount = await this.commentRepository.count({
      where: { entryId, createdAt: MoreThan(oneYearAgo) },
    });

    // 5. 计算各项得分
    const scores = this.calculateScores({
      participatedCount,
      witnessedCount,
      heardCount,
      contributorProvinceCount,
      latestParticipationYear,
      recentEditCount,
      recentMediaCount,
      recentCommentCount,
      viewCount: entry.viewCount,
      favoriteCount: entry.favoriteCount,
      lastHeldYear: entry.lastHeldYear,
      currentYear: now.getFullYear(),
    });

    // 6. 推断传承状态
    const heritageStatus = this.inferHeritageStatus(scores);

    // 7. 推断参与规模
    const scale = this.inferScale(participatedCount, witnessedCount, heardCount, contributorProvinceCount);

    // 8. 推断持续时间
    const duration = this.inferDuration(participations, entry);

    // 9. 计算置信度
    const confidence = this.calculateConfidence(totalParticipation, recentEditCount, recentCommentCount);

    // 10. 更新条目统计字段
    await this.updateEntryStats(entryId, {
      participatedCount,
      witnessedCount,
      heardCount,
      contributorProvinceCount,
      latestParticipationYear,
      recentEditCount,
      recentMediaCount,
      computedHeritageStatus: heritageStatus,
      computedScale: scale,
      computedDuration: duration,
      algorithmConfidence: confidence,
    });

    return {
      heritageStatus,
      scale,
      duration,
      confidence,
      details: scores,
    };
  }

  /**
   * 计算各项得分
   */
  private calculateScores(data: {
    participatedCount: number;
    witnessedCount: number;
    heardCount: number;
    contributorProvinceCount: number;
    latestParticipationYear: number | null;
    recentEditCount: number;
    recentMediaCount: number;
    recentCommentCount: number;
    viewCount: number;
    favoriteCount: number;
    lastHeldYear: number | null;
    currentYear: number;
  }) {
    // 活跃度得分 (0-100)：基于编辑、媒体、评论
    const activityScore = Math.min(100,
      data.recentEditCount * 15 +
      data.recentMediaCount * 20 +
      data.recentCommentCount * 5
    );

    // 参与度得分 (0-100)：基于用户参与反馈
    // "参与过"权重最高，"见过"次之，"听说过"最低
    const participationScore = Math.min(100,
      data.participatedCount * 10 +
      data.witnessedCount * 5 +
      data.heardCount * 2
    );

    // 传播度得分 (0-100)：基于地理分布和关注度
    const spreadScore = Math.min(100,
      data.contributorProvinceCount * 8 +
      Math.log10(data.viewCount + 1) * 10 +
      data.favoriteCount * 2
    );

    // 时效性得分 (0-100)：基于最近参与年份
    let recencyScore = 50; // 默认中等
    if (data.latestParticipationYear) {
      const yearsDiff = data.currentYear - data.latestParticipationYear;
      if (yearsDiff <= 1) recencyScore = 100;
      else if (yearsDiff <= 3) recencyScore = 80;
      else if (yearsDiff <= 5) recencyScore = 60;
      else if (yearsDiff <= 10) recencyScore = 40;
      else recencyScore = 20;
    } else if (data.lastHeldYear) {
      const yearsDiff = data.currentYear - data.lastHeldYear;
      if (yearsDiff <= 1) recencyScore = 90;
      else if (yearsDiff <= 3) recencyScore = 70;
      else if (yearsDiff <= 5) recencyScore = 50;
      else if (yearsDiff <= 10) recencyScore = 30;
      else recencyScore = 10;
    }

    return { activityScore, participationScore, spreadScore, recencyScore };
  }

  /**
   * 推断传承状态
   */
  private inferHeritageStatus(scores: {
    activityScore: number;
    participationScore: number;
    spreadScore: number;
    recencyScore: number;
  }): HeritageStatus {
    // 综合得分
    const totalScore = (
      scores.activityScore * 0.25 +
      scores.participationScore * 0.30 +
      scores.spreadScore * 0.20 +
      scores.recencyScore * 0.25
    );

    // 根据综合得分判断状态
    if (totalScore >= 70) {
      return HeritageStatus.ACTIVE;
    } else if (totalScore >= 40) {
      // 如果时效性高但其他得分低，可能是复兴中
      if (scores.recencyScore >= 70 && scores.participationScore < 30) {
        return HeritageStatus.REVIVING;
      }
      return HeritageStatus.ENDANGERED;
    } else if (totalScore >= 20) {
      // 如果有近期活动但整体得分低，可能是复兴中
      if (scores.recencyScore >= 50 && scores.activityScore >= 30) {
        return HeritageStatus.REVIVING;
      }
      return HeritageStatus.ENDANGERED;
    } else {
      // 如果完全没有近期数据，可能已消亡
      if (scores.recencyScore <= 20 && scores.activityScore <= 10) {
        return HeritageStatus.EXTINCT;
      }
      return HeritageStatus.ENDANGERED;
    }
  }

  /**
   * 推断参与规模
   */
  private inferScale(
    participatedCount: number,
    witnessedCount: number,
    heardCount: number,
    provinceCount: number,
  ): ParticipantScale {
    const totalEngagement = participatedCount + witnessedCount + heardCount;
    const directParticipation = participatedCount + witnessedCount;

    // 基于参与人数和地理分布综合判断
    if (provinceCount >= 20 || totalEngagement >= 100) {
      return ParticipantScale.MASSIVE;  // 全国性
    } else if (provinceCount >= 10 || totalEngagement >= 50) {
      return ParticipantScale.LARGE;    // 大范围
    } else if (provinceCount >= 5 || totalEngagement >= 20) {
      return ParticipantScale.MEDIUM;   // 中等规模
    } else if (directParticipation >= 5 || totalEngagement >= 10) {
      return ParticipantScale.SMALL;    // 小范围
    } else {
      return ParticipantScale.TINY;     // 极少数
    }
  }

  /**
   * 推断持续时间
   */
  private inferDuration(participations: Participation[], entry: Entry): string {
    // 收集所有年份数据
    const years = participations
      .map(p => p.year)
      .filter(Boolean)
      .sort((a, b) => a - b);

    if (years.length >= 2) {
      const minYear = years[0];
      const maxYear = years[years.length - 1];
      const span = maxYear - minYear;

      if (span >= 10) {
        return `持续${span}年以上`;
      } else if (span >= 5) {
        return `持续${span}年`;
      } else if (span >= 1) {
        return `近${span}年有记录`;
      }
    }

    // 如果没有足够的年份数据，使用条目的 duration 字段
    if (entry.duration) {
      return entry.duration;
    }

    // 默认返回
    return '待确认';
  }

  /**
   * 计算置信度
   */
  private calculateConfidence(
    totalParticipation: number,
    recentEditCount: number,
    recentCommentCount: number,
  ): number {
    // 数据越多，置信度越高
    let confidence = 0;

    // 参与反馈数量
    if (totalParticipation >= 50) confidence += 40;
    else if (totalParticipation >= 20) confidence += 30;
    else if (totalParticipation >= 10) confidence += 20;
    else if (totalParticipation >= 5) confidence += 10;
    else confidence += totalParticipation * 2;

    // 编辑活跃度
    if (recentEditCount >= 10) confidence += 30;
    else if (recentEditCount >= 5) confidence += 20;
    else if (recentEditCount >= 1) confidence += 10;

    // 评论活跃度
    if (recentCommentCount >= 20) confidence += 30;
    else if (recentCommentCount >= 10) confidence += 20;
    else if (recentCommentCount >= 5) confidence += 10;
    else confidence += recentCommentCount;

    return Math.min(100, confidence);
  }

  /**
   * 更新条目统计字段
   */
  private async updateEntryStats(entryId: number, stats: {
    participatedCount: number;
    witnessedCount: number;
    heardCount: number;
    contributorProvinceCount: number;
    latestParticipationYear: number | null;
    recentEditCount: number;
    recentMediaCount: number;
    computedHeritageStatus: HeritageStatus;
    computedScale: string;
    computedDuration: string;
    algorithmConfidence: number;
  }) {
    await this.entryRepository.update(entryId, {
      participatedCount: stats.participatedCount,
      witnessedCount: stats.witnessedCount,
      heardCount: stats.heardCount,
      contributorProvinceCount: stats.contributorProvinceCount,
      latestParticipationYear: stats.latestParticipationYear || undefined,
      recentEditCount: stats.recentEditCount,
      recentMediaCount: stats.recentMediaCount,
      computedHeritageStatus: stats.computedHeritageStatus,
      computedScale: stats.computedScale,
      computedDuration: stats.computedDuration,
      algorithmConfidence: stats.algorithmConfidence,
      lastComputedAt: new Date(),
    });
  }

  /**
   * 批量计算所有条目的传承状态
   */
  async computeAllEntries(): Promise<{ processed: number; errors: number }> {
    const entries = await this.entryRepository.find({
      where: { reviewStatus: 'approved' as any },
      select: ['id'],
    });

    let processed = 0;
    let errors = 0;

    for (const entry of entries) {
      try {
        await this.computeHeritageStatus(entry.id);
        processed++;
      } catch (error) {
        this.logger.error(`Failed to compute heritage status for entry ${entry.id}:`, error);
        errors++;
      }
    }

    this.logger.log(`Heritage status computation completed: ${processed} processed, ${errors} errors`);
    return { processed, errors };
  }

  /**
   * 获取条目的传承状态详情
   */
  async getHeritageDetails(entryId: number) {
    const entry = await this.entryRepository.findOne({ where: { id: entryId } });
    if (!entry) {
      return null;
    }

    // 获取参与统计
    const participationStats = await this.participationRepository
      .createQueryBuilder('p')
      .select('p.type', 'type')
      .addSelect('COUNT(*)', 'count')
      .where('p.entryId = :entryId', { entryId })
      .groupBy('p.type')
      .getRawMany();

    // 获取年份分布
    const yearDistribution = await this.participationRepository
      .createQueryBuilder('p')
      .select('p.year', 'year')
      .addSelect('COUNT(*)', 'count')
      .where('p.entryId = :entryId', { entryId })
      .andWhere('p.year IS NOT NULL')
      .groupBy('p.year')
      .orderBy('p.year', 'DESC')
      .getRawMany();

    // 获取地区分布
    const regionDistribution = await this.participationRepository
      .createQueryBuilder('p')
      .leftJoin('p.userProvince', 'province')
      .select('province.name', 'provinceName')
      .addSelect('COUNT(*)', 'count')
      .where('p.entryId = :entryId', { entryId })
      .andWhere('p.userProvinceId IS NOT NULL')
      .groupBy('province.name')
      .orderBy('count', 'DESC')
      .getRawMany();

    return {
      entryId,
      // 手动设置的状态
      manualHeritageStatus: entry.heritageStatus,
      manualParticipantScale: entry.participantScale,
      manualDuration: entry.duration,
      manualProtectionLevel: entry.protectionLevel,
      // 算法计算的状态
      computedHeritageStatus: entry.computedHeritageStatus,
      computedScale: entry.computedScale,
      computedDuration: entry.computedDuration,
      algorithmConfidence: entry.algorithmConfidence,
      lastComputedAt: entry.lastComputedAt,
      // 统计数据
      stats: {
        participatedCount: entry.participatedCount,
        witnessedCount: entry.witnessedCount,
        heardCount: entry.heardCount,
        contributorProvinceCount: entry.contributorProvinceCount,
        latestParticipationYear: entry.latestParticipationYear,
        recentEditCount: entry.recentEditCount,
        recentMediaCount: entry.recentMediaCount,
      },
      // 分布数据
      participationStats,
      yearDistribution,
      regionDistribution,
    };
  }
}
