import { Injectable, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Report, ReportTargetType, ReportStatus } from '../../database/entities/report.entity';
import { CreateReportDto } from './dto/create-report.dto';

@Injectable()
export class ReportService {
  constructor(
    @InjectRepository(Report)
    private reportRepository: Repository<Report>,
  ) {}

  async reportEntry(entryId: number, dto: CreateReportDto, userId: number) {
    return this.createReport(ReportTargetType.ENTRY, entryId, dto, userId);
  }

  async reportComment(commentId: number, dto: CreateReportDto, userId: number) {
    return this.createReport(ReportTargetType.COMMENT, commentId, dto, userId);
  }

  async reportUser(targetUserId: number, dto: CreateReportDto, userId: number) {
    return this.createReport(ReportTargetType.USER, targetUserId, dto, userId);
  }

  private async createReport(
    targetType: ReportTargetType,
    targetId: number,
    dto: CreateReportDto,
    userId: number,
  ) {
    const existing = await this.reportRepository.findOne({
      where: {
        reporterId: userId,
        targetType,
        targetId,
      },
      order: { createdAt: 'DESC' },
    });

    if (existing && existing.status === ReportStatus.PENDING) {
      throw new ConflictException('您已经举报过了，请等待处理');
    }

    const report = this.reportRepository.create({
      reporterId: userId,
      targetType,
      targetId,
      reason: dto.reason as any,
      description: dto.description,
    });

    await this.reportRepository.save(report);

    return { message: '举报成功，我们会尽快处理' };
  }
}
