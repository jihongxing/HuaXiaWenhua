import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Entry, ReviewStatus } from '../../database/entities/entry.entity';
import { EntryRevision } from '../../database/entities/entry-revision.entity';
import { Vote } from '../../database/entities/vote.entity';
import { Favorite } from '../../database/entities/favorite.entity';
import { Media } from '../../database/entities/media.entity';
import { User, UserRole } from '../../database/entities/user.entity';
import { BaseDataService } from '../base-data/base-data.service';
import { CreateEntryDto, UpdateEntryDto, QueryEntryDto, SortBy } from './dto';

@Injectable()
export class EntryService {
  constructor(
    @InjectRepository(Entry)
    private entryRepository: Repository<Entry>,
    @InjectRepository(EntryRevision)
    private revisionRepository: Repository<EntryRevision>,
    @InjectRepository(Vote)
    private voteRepository: Repository<Vote>,
    @InjectRepository(Favorite)
    private favoriteRepository: Repository<Favorite>,
    @InjectRepository(Media)
    private mediaRepository: Repository<Media>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private baseDataService: BaseDataService,
  ) {}

  async findAll(query: QueryEntryDto, userId?: number) {
    const {
      keyword,
      solarTermId,
      provinceId,
      cityId,
      countyId,
      categoryId,
      heritageStatus,
      reviewStatus = ReviewStatus.APPROVED,
      sortBy = SortBy.HEAT,
      page = 1,
      pageSize = 20,
    } = query;

    const qb = this.entryRepository
      .createQueryBuilder('entry')
      .leftJoinAndSelect('entry.solarTerm', 'solarTerm')
      .leftJoinAndSelect('entry.category', 'category')
      .leftJoinAndSelect('entry.author', 'author')
      .where('entry.reviewStatus = :reviewStatus', { reviewStatus });

    if (keyword) {
      qb.andWhere(
        '(entry.title ILIKE :keyword OR entry.aliases ILIKE :keyword OR entry.summary ILIKE :keyword)',
        { keyword: `%${keyword}%` },
      );
    }

    if (solarTermId) qb.andWhere('entry.solarTermId = :solarTermId', { solarTermId });
    if (provinceId) qb.andWhere('entry.provinceId = :provinceId', { provinceId });
    if (cityId) qb.andWhere('entry.cityId = :cityId', { cityId });
    if (countyId) qb.andWhere('entry.countyId = :countyId', { countyId });
    if (categoryId) qb.andWhere('entry.categoryId = :categoryId', { categoryId });
    if (heritageStatus) qb.andWhere('entry.heritageStatus = :heritageStatus', { heritageStatus });

    // Sorting
    switch (sortBy) {
      case SortBy.HEAT:
        qb.orderBy('entry.heatScore', 'DESC');
        break;
      case SortBy.APPROVAL:
        qb.orderBy('entry.approvalRate', 'DESC');
        break;
      case SortBy.NEWEST:
        qb.orderBy('entry.publishedAt', 'DESC');
        break;
      case SortBy.VIEWS:
        qb.orderBy('entry.viewCount', 'DESC');
        break;
    }

    const [list, total] = await qb
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    return {
      list: list.map(entry => this.formatEntryListItem(entry)),
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    };
  }

  async findById(id: number, userId?: number) {
    const entry = await this.entryRepository.findOne({
      where: { id },
      relations: ['solarTerm', 'category', 'subCategory', 'author', 'province', 'city', 'county', 'town'],
    });

    if (!entry) {
      throw new NotFoundException('条目不存在');
    }

    // Increment view count
    await this.entryRepository.increment({ id }, 'viewCount', 1);

    // Get user vote and favorite status
    let userVote: number | null = null;
    let userFavorited = false;

    if (userId) {
      const vote = await this.voteRepository.findOne({
        where: { entryId: id, userId },
      });
      userVote = vote?.voteType ?? null;

      const favorite = await this.favoriteRepository.findOne({
        where: { entryId: id, userId },
      });
      userFavorited = !!favorite;
    }

    // Get media
    const media = await this.mediaRepository.find({
      where: { entryId: id },
      order: { orderNum: 'ASC' },
    });

    return {
      ...this.formatEntryDetail(entry),
      media: media.map(m => ({
        id: m.id,
        url: m.url,
        thumbnailUrl: m.thumbnailUrl,
        title: m.title,
        description: m.description,
        type: m.type,
      })),
      userVote,
      userFavorited,
    };
  }

  async create(dto: CreateEntryDto, userId: number) {
    // Generate region path
    let regionPath = '';
    if (dto.provinceId) {
      regionPath = await this.baseDataService.getRegionPath(
        dto.townId || dto.countyId || dto.cityId || dto.provinceId,
      );
    }

    const entryData: any = {
      title: dto.title,
      aliases: dto.aliases,
      summary: dto.summary,
      solarTermId: dto.solarTermId,
      lunarDate: dto.lunarDate,
      duration: dto.duration,
      frequency: dto.frequency,
      provinceId: dto.provinceId,
      cityId: dto.cityId,
      countyId: dto.countyId,
      townId: dto.townId,
      specificLocation: dto.specificLocation,
      latitude: dto.latitude,
      longitude: dto.longitude,
      categoryId: dto.categoryId,
      subCategoryId: dto.subCategoryId,
      description: dto.description,
      process: null,
      culturalMeaning: dto.culturalMeaning,
      historicalOrigin: dto.historicalOrigin,
      relatedLegends: dto.relatedLegends,
      taboos: dto.taboos,
      sources: null,
      heritageStatus: dto.heritageStatus,
      lastHeldYear: dto.lastHeldYear,
      participantScale: dto.participantScale,
      protectionLevel: dto.protectionLevel,
      coverImageUrl: null,
      regionPath,
      authorId: userId,
      reviewStatus: ReviewStatus.PENDING,
    };

    const entry = this.entryRepository.create(entryData);

    const savedEntry = (await this.entryRepository.save(entry)) as unknown as Entry;

    // Update media entry association
    if (dto.mediaIds?.length) {
      await this.mediaRepository.update(
        { id: In(dto.mediaIds) },
        { entryId: savedEntry.id },
      );
    }

    // Update user entry count
    await this.userRepository.increment({ id: userId }, 'entryCount', 1);

    return {
      id: savedEntry.id,
      reviewStatus: savedEntry.reviewStatus,
    };
  }

  async update(id: number, dto: UpdateEntryDto, userId: number) {
    const entry = await this.entryRepository.findOne({
      where: { id },
      relations: ['author'],
    });

    if (!entry) {
      throw new NotFoundException('条目不存在');
    }

    // Check permission
    const user = await this.userRepository.findOne({ where: { id: userId } });
    const canEdit = entry.authorId === userId || 
                    user?.role === UserRole.ADMIN || 
                    user?.role === UserRole.REVIEWER ||
                    (user?.level ?? 0) >= 5;

    if (!canEdit) {
      throw new ForbiddenException('没有编辑权限');
    }

    // Create revision
    const revision = this.revisionRepository.create({
      entryId: id,
      version: entry.version,
      contentSnapshot: this.createSnapshot(entry),
      editorId: userId,
      editSummary: dto.editSummary,
      reviewStatus: ReviewStatus.PENDING,
    });
    await this.revisionRepository.save(revision);

    // Update region path if location changed
    let regionPath = entry.regionPath;
    if (dto.provinceId || dto.cityId || dto.countyId || dto.townId) {
      regionPath = await this.baseDataService.getRegionPath(
        dto.townId || dto.countyId || dto.cityId || dto.provinceId || entry.provinceId,
      );
    }

    // Update entry
    const { editSummary, mediaIds, ...updateData } = dto;
    
    Object.assign(entry, {
      ...updateData,
      aliases: dto.aliases ?? entry.aliases,
      process: entry.process,
      sources: entry.sources,
      regionPath,
      version: entry.version + 1,
      reviewStatus: ReviewStatus.PENDING,
    });

    await this.entryRepository.save(entry);

    // Update user edit count
    if (entry.authorId !== userId) {
      await this.userRepository.increment({ id: userId }, 'editCount', 1);
    }

    return {
      id: entry.id,
      version: entry.version,
      reviewStatus: entry.reviewStatus,
    };
  }

  async delete(id: number, userId: number) {
    const entry = await this.entryRepository.findOne({ where: { id } });

    if (!entry) {
      throw new NotFoundException('条目不存在');
    }

    const user = await this.userRepository.findOne({ where: { id: userId } });
    const canDelete = entry.authorId === userId || user?.role === UserRole.ADMIN;

    if (!canDelete) {
      throw new ForbiddenException('没有删除权限');
    }

    await this.entryRepository.softDelete(id);

    return { message: '删除成功' };
  }

  async getRevisions(entryId: number, page: number = 1, pageSize: number = 20) {
    const [list, total] = await this.revisionRepository
      .createQueryBuilder('revision')
      .where('revision.entryId = :entryId', { entryId })
      .leftJoinAndSelect('revision.editor', 'editor')
      .orderBy('revision.version', 'DESC')
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    return {
      list: list.map(rev => ({
        id: rev.id,
        version: rev.version,
        editSummary: rev.editSummary,
        editor: {
          id: rev.editor.id,
          nickname: rev.editor.nickname,
          avatar: rev.editor.avatarUrl,
        },
        reviewStatus: rev.reviewStatus,
        createdAt: rev.createdAt,
      })),
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    };
  }

  async getRevisionDetail(entryId: number, revisionId: number) {
    const revision = await this.revisionRepository.findOne({
      where: { id: revisionId, entryId },
      relations: ['editor'],
    });

    if (!revision) {
      throw new NotFoundException('版本不存在');
    }

    return {
      id: revision.id,
      version: revision.version,
      contentSnapshot: revision.contentSnapshot,
      editSummary: revision.editSummary,
      editor: {
        id: revision.editor.id,
        nickname: revision.editor.nickname,
        avatar: revision.editor.avatarUrl,
      },
      reviewStatus: revision.reviewStatus,
      reviewComment: revision.reviewComment,
      createdAt: revision.createdAt,
    };
  }

  async getHotEntries(period: 'week' | 'month' | 'year' = 'week', limit: number = 10) {
    const startDate = this.getPeriodStartDate(period);

    const entries = await this.entryRepository
      .createQueryBuilder('entry')
      .leftJoinAndSelect('entry.solarTerm', 'solarTerm')
      .leftJoinAndSelect('entry.category', 'category')
      .where('entry.reviewStatus = :status', { status: ReviewStatus.APPROVED })
      .andWhere('entry.publishedAt >= :startDate', { startDate })
      .orderBy('entry.heatScore', 'DESC')
      .limit(limit)
      .getMany();

    return entries.map(entry => this.formatEntryListItem(entry));
  }

  async getEntriesBySolarTerm(solarTermId: number, page: number = 1, pageSize: number = 20) {
    const [list, total] = await this.entryRepository
      .createQueryBuilder('entry')
      .leftJoinAndSelect('entry.solarTerm', 'solarTerm')
      .leftJoinAndSelect('entry.category', 'category')
      .leftJoinAndSelect('entry.author', 'author')
      .where('entry.solarTermId = :solarTermId', { solarTermId })
      .andWhere('entry.reviewStatus = :status', { status: ReviewStatus.APPROVED })
      .orderBy('entry.heatScore', 'DESC')
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    return {
      list: list.map(entry => this.formatEntryListItem(entry)),
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    };
  }

  async getLunarFestivals(page: number = 1, pageSize: number = 50) {
    const [list, total] = await this.entryRepository
      .createQueryBuilder('entry')
      .leftJoinAndSelect('entry.category', 'category')
      .leftJoinAndSelect('entry.author', 'author')
      .where('entry.lunarDate IS NOT NULL')
      .andWhere('entry.lunarDate != :empty', { empty: '' })
      .andWhere('entry.reviewStatus = :status', { status: ReviewStatus.APPROVED })
      .orderBy('entry.heatScore', 'DESC')
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    return {
      list: list.map(entry => ({
        ...this.formatEntryListItem(entry),
        lunarDate: entry.lunarDate,
        timeType: entry.timeType,
      })),
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    };
  }

  async getEntriesByProvince(provinceId: number, limit: number = 10) {
    const entries = await this.entryRepository
      .createQueryBuilder('entry')
      .leftJoinAndSelect('entry.solarTerm', 'solarTerm')
      .leftJoinAndSelect('entry.category', 'category')
      .leftJoinAndSelect('entry.author', 'author')
      .where('entry.provinceId = :provinceId', { provinceId })
      .andWhere('entry.reviewStatus = :status', { status: ReviewStatus.APPROVED })
      .orderBy('entry.heatScore', 'DESC')
      .limit(limit)
      .getMany();

    return entries.map(entry => this.formatEntryListItem(entry));
  }

  private formatEntryListItem(entry: Entry) {
    return {
      id: entry.id,
      title: entry.title,
      summary: entry.summary,
      coverImage: entry.coverImageUrl,
      solarTerm: entry.solarTerm ? { id: entry.solarTerm.id, name: entry.solarTerm.name } : null,
      regionPath: entry.regionPath,
      category: entry.category ? { id: entry.category.id, name: entry.category.name } : null,
      approvalRate: entry.approvalRate,
      heatScore: entry.heatScore,
      viewCount: entry.viewCount,
      author: entry.author ? {
        id: entry.author.id,
        nickname: entry.author.nickname,
        avatar: entry.author.avatarUrl,
      } : null,
      publishedAt: entry.publishedAt,
    };
  }

  private formatEntryDetail(entry: Entry) {
    return {
      id: entry.id,
      title: entry.title,
      aliases: entry.aliases?.split(',').filter(Boolean) || [],
      summary: entry.summary,
      solarTerm: entry.solarTerm,
      lunarDate: entry.lunarDate,
      duration: entry.duration,
      frequency: entry.frequency,
      region: {
        provinceId: entry.provinceId,
        provinceName: entry.province?.name,
        cityId: entry.cityId,
        cityName: entry.city?.name,
        countyId: entry.countyId,
        countyName: entry.county?.name,
        townId: entry.townId,
        townName: entry.town?.name,
        path: entry.regionPath,
      },
      specificLocation: entry.specificLocation,
      latitude: entry.latitude,
      longitude: entry.longitude,
      category: entry.category,
      subCategory: entry.subCategory,
      description: entry.description,
      process: entry.process ? JSON.parse(entry.process) : [],
      culturalMeaning: entry.culturalMeaning,
      historicalOrigin: entry.historicalOrigin,
      relatedLegends: entry.relatedLegends,
      taboos: entry.taboos,
      sources: entry.sources ? JSON.parse(entry.sources) : [],
      heritageStatus: entry.heritageStatus,
      lastHeldYear: entry.lastHeldYear,
      participantScale: entry.participantScale,
      protectionLevel: entry.protectionLevel,
      coverImage: entry.coverImageUrl,
      author: entry.author ? {
        id: entry.author.id,
        nickname: entry.author.nickname,
        avatar: entry.author.avatarUrl,
        level: entry.author.level,
      } : null,
      viewCount: entry.viewCount,
      upvoteCount: entry.upvoteCount,
      downvoteCount: entry.downvoteCount,
      approvalRate: entry.approvalRate,
      heatScore: entry.heatScore,
      favoriteCount: entry.favoriteCount,
      commentCount: entry.commentCount,
      version: entry.version,
      publishedAt: entry.publishedAt,
      createdAt: entry.createdAt,
      updatedAt: entry.updatedAt,
    };
  }

  private createSnapshot(entry: Entry): object {
    return {
      title: entry.title,
      aliases: entry.aliases,
      summary: entry.summary,
      solarTermId: entry.solarTermId,
      lunarDate: entry.lunarDate,
      duration: entry.duration,
      frequency: entry.frequency,
      provinceId: entry.provinceId,
      cityId: entry.cityId,
      countyId: entry.countyId,
      townId: entry.townId,
      specificLocation: entry.specificLocation,
      latitude: entry.latitude,
      longitude: entry.longitude,
      regionPath: entry.regionPath,
      categoryId: entry.categoryId,
      subCategoryId: entry.subCategoryId,
      description: entry.description,
      process: entry.process,
      culturalMeaning: entry.culturalMeaning,
      historicalOrigin: entry.historicalOrigin,
      relatedLegends: entry.relatedLegends,
      taboos: entry.taboos,
      sources: entry.sources,
      heritageStatus: entry.heritageStatus,
      lastHeldYear: entry.lastHeldYear,
      participantScale: entry.participantScale,
      protectionLevel: entry.protectionLevel,
      coverImageUrl: entry.coverImageUrl,
    };
  }

  private getPeriodStartDate(period: 'week' | 'month' | 'year'): Date {
    const date = new Date();
    switch (period) {
      case 'week':
        date.setDate(date.getDate() - 7);
        break;
      case 'month':
        date.setMonth(date.getMonth() - 1);
        break;
      case 'year':
        date.setFullYear(date.getFullYear() - 1);
        break;
    }
    return date;
  }
}

// Import In operator
import { In } from 'typeorm';
