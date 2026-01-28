import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Participation, ParticipationType } from '../../database/entities/participation.entity';
import { Entry } from '../../database/entities/entry.entity';
import { User } from '../../database/entities/user.entity';
import { HeritageAlgorithmService } from './heritage-algorithm.service';

export interface CreateParticipationDto {
  entryId: number;
  type: ParticipationType;
  year?: number;
  note?: string;
}

@Injectable()
export class ParticipationService {
  constructor(
    @InjectRepository(Participation)
    private participationRepository: Repository<Participation>,
    @InjectRepository(Entry)
    private entryRepository: Repository<Entry>,
    private heritageAlgorithmService: HeritageAlgorithmService,
  ) {}

  /**
   * 添加用户参与记录
   */
  async addParticipation(userId: number, dto: CreateParticipationDto, user: User) {
    // 检查条目是否存在
    const entry = await this.entryRepository.findOne({ where: { id: dto.entryId } });
    if (!entry) {
      throw new NotFoundException('条目不存在');
    }

    // 检查是否已经有记录
    const existing = await this.participationRepository.findOne({
      where: { entryId: dto.entryId, userId },
    });

    if (existing) {
      // 更新现有记录
      existing.type = dto.type;
      existing.year = dto.year || existing.year;
      existing.note = dto.note || existing.note;
      await this.participationRepository.save(existing);
    } else {
      // 创建新记录
      const participation = this.participationRepository.create({
        entryId: dto.entryId,
        userId,
        type: dto.type,
        year: dto.year,
        userProvinceId: user.hometownProvinceId || undefined,
        note: dto.note,
      });
      await this.participationRepository.save(participation);
    }

    // 异步重新计算传承状态
    this.heritageAlgorithmService.computeHeritageStatus(dto.entryId).catch(err => {
      console.error('Failed to recompute heritage status:', err);
    });

    return { message: '记录成功' };
  }

  /**
   * 删除用户参与记录
   */
  async removeParticipation(userId: number, entryId: number) {
    const participation = await this.participationRepository.findOne({
      where: { entryId, userId },
    });

    if (!participation) {
      throw new NotFoundException('记录不存在');
    }

    await this.participationRepository.remove(participation);

    // 异步重新计算传承状态
    this.heritageAlgorithmService.computeHeritageStatus(entryId).catch(err => {
      console.error('Failed to recompute heritage status:', err);
    });

    return { message: '删除成功' };
  }

  /**
   * 获取用户对某条目的参与记录
   */
  async getUserParticipation(userId: number, entryId: number) {
    const participation = await this.participationRepository.findOne({
      where: { entryId, userId },
    });

    return participation || null;
  }

  /**
   * 获取条目的参与统计
   */
  async getEntryParticipationStats(entryId: number) {
    const stats = await this.participationRepository
      .createQueryBuilder('p')
      .select('p.type', 'type')
      .addSelect('COUNT(*)', 'count')
      .where('p.entryId = :entryId', { entryId })
      .groupBy('p.type')
      .getRawMany();

    const result = {
      participated: 0,
      witnessed: 0,
      heard: 0,
      total: 0,
    };

    for (const stat of stats) {
      const count = parseInt(stat.count, 10);
      result.total += count;
      if (stat.type === ParticipationType.PARTICIPATED) {
        result.participated = count;
      } else if (stat.type === ParticipationType.WITNESSED) {
        result.witnessed = count;
      } else if (stat.type === ParticipationType.HEARD) {
        result.heard = count;
      }
    }

    return result;
  }

  /**
   * 获取条目的参与者列表
   */
  async getEntryParticipants(entryId: number, type?: ParticipationType, page = 1, pageSize = 20) {
    const qb = this.participationRepository
      .createQueryBuilder('p')
      .leftJoinAndSelect('p.user', 'user')
      .leftJoinAndSelect('p.userProvince', 'province')
      .where('p.entryId = :entryId', { entryId });

    if (type) {
      qb.andWhere('p.type = :type', { type });
    }

    const [list, total] = await qb
      .orderBy('p.createdAt', 'DESC')
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    return {
      list: list.map(p => ({
        id: p.id,
        type: p.type,
        year: p.year,
        note: p.note,
        user: {
          id: p.user.id,
          nickname: p.user.nickname,
          avatar: p.user.avatarUrl,
        },
        province: p.userProvince?.name || null,
        createdAt: p.createdAt,
      })),
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    };
  }
}
