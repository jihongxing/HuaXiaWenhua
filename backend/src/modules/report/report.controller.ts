import {
  Controller,
  Post,
  Body,
  Param,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ReportService } from './report.service';
import { CreateReportDto } from './dto/create-report.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../../database/entities/user.entity';

@ApiTags('举报')
@Controller()
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ReportController {
  constructor(private readonly reportService: ReportService) {}

  @Post('entries/:id/report')
  @ApiOperation({ summary: '举报条目' })
  @ApiResponse({ status: 200, description: '举报成功' })
  async reportEntry(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateReportDto,
    @CurrentUser() user: User,
  ) {
    return this.reportService.reportEntry(id, dto, user.id);
  }

  @Post('comments/:id/report')
  @ApiOperation({ summary: '举报评论' })
  @ApiResponse({ status: 200, description: '举报成功' })
  async reportComment(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateReportDto,
    @CurrentUser() user: User,
  ) {
    return this.reportService.reportComment(id, dto, user.id);
  }

  @Post('users/:id/report')
  @ApiOperation({ summary: '举报用户' })
  @ApiResponse({ status: 200, description: '举报成功' })
  async reportUser(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateReportDto,
    @CurrentUser() user: User,
  ) {
    return this.reportService.reportUser(id, dto, user.id);
  }
}
