import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, MoreThanOrEqual } from 'typeorm';
import { Entry, ReviewStatus } from '../../database/entities/entry.entity';
import { EntryRevision } from '../../database/entities/entry-revision.entity';
import { User, UserRole, UserStatus } from '../../database/entities/user.entity';
import { Report, ReportStatus } from '../../database/entities/report.entity';
import { Comment } from '../../database/entities/comment.entity';
import { Notification, NotificationType } from '../../database/entities/notification.entity';
import { AdminLog } from '../../database/entities/admin-log.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Entry)
    private entryRepository: Repository<Entry>,
    @InjectRepository(EntryRevision)
    private revisionRepository: Repository<EntryRevision>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Report)
    private reportRepository: Repository<Report>,
    @InjectRepository(Comment)
    private commentRepository: Repository<Comment>,
    @InjectRepository(Notification)
    private notificationRepository: Repository<Notification>,
    @InjectRepository(AdminLog)
    private adminLogRepository: Repository<AdminLog>,
  ) {}

  // Review Management
  async getPendingReviews(type: 'entry' | 'revision' | 'all' = 'all', page = 1, pageSize = 20) {
    if (type === 'entry' || type === 'all') {
      const [entries, entryTotal] = await this.entryRepository
        .createQueryBuilder('entry')
        .where('entry.reviewStatus = :status', { status: ReviewStatus.PENDING })
        .leftJoinAndSelect('entry.author', 'author')
        .leftJoinAndSelect('entry.category', 'category')
        .orderBy('entry.createdAt', 'ASC')
        .skip((page - 1) * pageSize)
        .take(pageSize)
        .getManyAndCount();

      if (type === 'entry') {
        return {
          list: entries.map(e => ({
            id: e.id,
            type: 'entry',
            title: e.title,
            author: { id: e.author.id, nickname: e.author.nickname },
            category: e.category?.name,
            createdAt: e.createdAt,
          })),
          pagination: { page, pageSize, total: entryTotal, totalPages: Math.ceil(entryTotal / pageSize) },
        };
      }
    }

    if (type === 'revision' || type === 'all') {
      const [revisions, revisionTotal] = await this.revisionRepository
        .createQueryBuilder('revision')
        .where('revision.reviewStatus = :status', { status: ReviewStatus.PENDING })
        .leftJoinAndSelect('revision.entry', 'entry')
        .leftJoinAndSelect('revision.editor', 'editor')
        .orderBy('revision.createdAt', 'ASC')
        .skip((page - 1) * pageSize)
        .take(pageSize)
        .getManyAndCount();

      if (type === 'revision') {
        return {
          list: revisions.map(r => ({
            id: r.id,
            type: 'revision',
            entryId: r.entryId,
            entryTitle: r.entry.title,
            version: r.version,
            editor: { id: r.editor.id, nickname: r.editor.nickname },
            editSummary: r.editSummary,
            createdAt: r.createdAt,
          })),
          pagination: { page, pageSize, total: revisionTotal, totalPages: Math.ceil(revisionTotal / pageSize) },
        };
      }
    }

    // Return combined for 'all'
    const [entries] = await this.entryRepository.findAndCount({
      where: { reviewStatus: ReviewStatus.PENDING },
    });
    const [revisions] = await this.revisionRepository.findAndCount({
      where: { reviewStatus: ReviewStatus.PENDING },
    });

    return {
      pendingEntries: entries.length,
      pendingRevisions: revisions.length,
    };
  }

  async approveEntry(entryId: number, reviewerId: number, comment?: string) {
    const entry = await this.entryRepository.findOne({
      where: { id: entryId },
      relations: ['author'],
    });

    if (!entry) {
      throw new NotFoundException('条目不存在');
    }

    entry.reviewStatus = ReviewStatus.APPROVED;
    entry.reviewerId = reviewerId;
    if (comment) {
      entry.reviewComment = comment;
    }
    entry.reviewedAt = new Date();
    entry.publishedAt = new Date();

    await this.entryRepository.save(entry);

    // Notify author
    await this.notificationRepository.save({
      userId: entry.authorId,
      type: NotificationType.ENTRY_APPROVED,
      title: '条目审核通过',
      content: `您的条目《${entry.title}》已通过审核`,
      referenceType: 'entry',
      referenceId: entry.id,
    });

    await this.logAction(reviewerId, 'approve_entry', 'entry', entryId);

    return { message: '审核通过' };
  }

  async rejectEntry(entryId: number, reviewerId: number, comment: string) {
    if (!comment) {
      throw new BadRequestException('请填写拒绝原因');
    }

    const entry = await this.entryRepository.findOne({
      where: { id: entryId },
    });

    if (!entry) {
      throw new NotFoundException('条目不存在');
    }

    entry.reviewStatus = ReviewStatus.REJECTED;
    entry.reviewerId = reviewerId;
    entry.reviewComment = comment;
    entry.reviewedAt = new Date();

    await this.entryRepository.save(entry);

    // Notify author
    await this.notificationRepository.save({
      userId: entry.authorId,
      type: NotificationType.ENTRY_REJECTED,
      title: '条目审核未通过',
      content: `您的条目《${entry.title}》未通过审核，原因：${comment}`,
      referenceType: 'entry',
      referenceId: entry.id,
    });

    await this.logAction(reviewerId, 'reject_entry', 'entry', entryId);

    return { message: '已拒绝' };
  }

  // Report Management
  async getReports(status?: ReportStatus, page = 1, pageSize = 20) {
    const where: any = {};
    if (status) where.status = status;

    const [reports, total] = await this.reportRepository
      .createQueryBuilder('report')
      .where(where)
      .leftJoinAndSelect('report.reporter', 'reporter')
      .orderBy('report.createdAt', 'DESC')
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    return {
      list: reports.map(r => ({
        id: r.id,
        targetType: r.targetType,
        targetId: r.targetId,
        reason: r.reason,
        description: r.description,
        status: r.status,
        reporter: { id: r.reporter.id, nickname: r.reporter.nickname },
        createdAt: r.createdAt,
      })),
      pagination: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) },
    };
  }

  async handleReport(reportId: number, handlerId: number, action: string, result: string) {
    const report = await this.reportRepository.findOne({ where: { id: reportId } });

    if (!report) {
      throw new NotFoundException('举报不存在');
    }

    report.status = action === 'ignore' ? ReportStatus.IGNORED : ReportStatus.RESOLVED;
    report.handlerId = handlerId;
    report.handleResult = result;
    report.handledAt = new Date();

    await this.reportRepository.save(report);
    await this.logAction(handlerId, 'handle_report', 'report', reportId);

    return { message: '处理成功' };
  }

  // User Management
  async getUsers(search?: string, role?: UserRole, status?: UserStatus, page = 1, pageSize = 20) {
    const qb = this.userRepository.createQueryBuilder('user');

    if (search) {
      qb.where('(user.nickname ILIKE :search OR user.email ILIKE :search OR user.phone ILIKE :search)', { search: `%${search}%` });
    }
    if (role) qb.andWhere('user.role = :role', { role });
    if (status) qb.andWhere('user.status = :status', { status });

    const [users, total] = await qb
      .orderBy('user.createdAt', 'DESC')
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    return {
      list: users.map(u => ({
        id: u.id,
        phone: u.phone,
        email: u.email,
        nickname: u.nickname,
        avatar: u.avatarUrl,
        role: u.role,
        status: u.status,
        level: u.level,
        points: u.points,
        entryCount: u.entryCount,
        editCount: u.editCount,
        createdAt: u.createdAt,
        lastLoginAt: u.lastLoginAt,
      })),
      pagination: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) },
    };
  }

  async updateUserStatus(userId: number, adminId: number, status: UserStatus, mutedUntil?: Date) {
    const user = await this.userRepository.findOne({ where: { id: userId } });

    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    user.status = status;
    if (status === UserStatus.MUTED && mutedUntil) {
      user.mutedUntil = mutedUntil;
    }

    await this.userRepository.save(user);
    await this.logAction(adminId, 'update_user_status', 'user', userId, { status, mutedUntil });

    return { message: '状态更新成功' };
  }

  async updateUserRole(userId: number, adminId: number, role: UserRole) {
    const user = await this.userRepository.findOne({ where: { id: userId } });

    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    user.role = role;
    await this.userRepository.save(user);
    await this.logAction(adminId, 'update_user_role', 'user', userId, { role });

    return { message: '角色更新成功' };
  }

  // Statistics
  async getStatistics() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const [
      totalEntries,
      totalUsers,
      totalComments,
      todayEntries,
      todayUsers,
      pendingReviews,
      pendingReports,
      weeklyActiveUsers,
    ] = await Promise.all([
      this.entryRepository.count({ where: { reviewStatus: ReviewStatus.APPROVED } }),
      this.userRepository.count(),
      this.commentRepository.count(),
      this.entryRepository.count({ where: { createdAt: MoreThanOrEqual(today) } }),
      this.userRepository.count({ where: { createdAt: MoreThanOrEqual(today) } }),
      this.entryRepository.count({ where: { reviewStatus: ReviewStatus.PENDING } }),
      this.reportRepository.count({ where: { status: ReportStatus.PENDING } }),
      this.userRepository.count({ where: { lastLoginAt: MoreThanOrEqual(weekAgo) } }),
    ]);

    return {
      totalEntries,
      totalUsers,
      totalComments,
      todayNewEntries: todayEntries,
      todayNewUsers: todayUsers,
      pendingReviews,
      pendingReports,
      weeklyActiveUsers,
    };
  }

  async getTrends(days = 7) {
    const trends: Array<{ date: string; entries: number; users: number }> = [];
    const today = new Date();

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);

      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const [entries, users] = await Promise.all([
        this.entryRepository.count({
          where: { createdAt: Between(date, nextDate) },
        }),
        this.userRepository.count({
          where: { createdAt: Between(date, nextDate) },
        }),
      ]);

      trends.push({
        date: date.toISOString().slice(0, 10),
        entries,
        users,
      });
    }

    return trends;
  }

  async getDistribution(type: 'category' | 'region' | 'heritageStatus') {
    if (type === 'category') {
      const result = await this.entryRepository
        .createQueryBuilder('entry')
        .select('category.name', 'name')
        .addSelect('COUNT(entry.id)', 'value')
        .leftJoin('entry.category', 'category')
        .where('entry.reviewStatus = :status', { status: ReviewStatus.APPROVED })
        .andWhere('category.id IS NOT NULL')
        .groupBy('category.id')
        .addGroupBy('category.name')
        .orderBy('value', 'DESC')
        .limit(10)
        .getRawMany();
      return result.map(r => ({ name: r.name || '未分类', value: parseInt(r.value) }));
    }

    if (type === 'heritageStatus') {
      const result = await this.entryRepository
        .createQueryBuilder('entry')
        .select('entry.heritageStatus', 'name')
        .addSelect('COUNT(entry.id)', 'value')
        .where('entry.reviewStatus = :status', { status: ReviewStatus.APPROVED })
        .groupBy('entry.heritageStatus')
        .getRawMany();
      
      const statusLabels: Record<string, string> = {
        active: '活跃传承',
        endangered: '濒危',
        extinct: '已消失',
        reviving: '复兴中',
      };
      return result.map(r => ({ 
        name: statusLabels[r.name] || r.name || '未知', 
        value: parseInt(r.value) 
      }));
    }

    // region - 通过关联查询省份名称
    const result = await this.entryRepository
      .createQueryBuilder('entry')
      .select('province.name', 'name')
      .addSelect('COUNT(entry.id)', 'value')
      .leftJoin('entry.province', 'province')
      .where('entry.reviewStatus = :status', { status: ReviewStatus.APPROVED })
      .andWhere('entry.provinceId IS NOT NULL')
      .groupBy('entry.provinceId')
      .addGroupBy('province.name')
      .orderBy('value', 'DESC')
      .limit(10)
      .getRawMany();
    return result.map(r => ({ name: r.name || '未知地区', value: parseInt(r.value) }));
  }

  private async logAction(
    adminId: number,
    action: string,
    targetType?: string,
    targetId?: number,
    details?: object,
  ) {
    await this.adminLogRepository.save({
      adminId,
      action,
      targetType,
      targetId,
      details,
    });
  }
}
