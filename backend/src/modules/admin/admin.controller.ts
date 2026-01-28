import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User, UserRole, UserStatus } from '../../database/entities/user.entity';
import { ReportStatus } from '../../database/entities/report.entity';

@ApiTags('管理后台')
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  // Review Management
  @Get('reviews')
  @Roles(UserRole.REVIEWER, UserRole.ADMIN)
  @ApiOperation({ summary: '获取待审核列表' })
  @ApiQuery({ name: 'type', required: false, enum: ['entry', 'revision', 'all'] })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  async getPendingReviews(
    @Query('type') type: 'entry' | 'revision' | 'all' = 'all',
    @Query('page') page = 1,
    @Query('pageSize') pageSize = 20,
  ) {
    return this.adminService.getPendingReviews(type, page, pageSize);
  }

  @Post('reviews/:id/approve')
  @Roles(UserRole.REVIEWER, UserRole.ADMIN)
  @ApiOperation({ summary: '审核通过' })
  async approveEntry(
    @Param('id', ParseIntPipe) id: number,
    @Body('comment') comment: string,
    @CurrentUser() user: User,
  ) {
    return this.adminService.approveEntry(id, user.id, comment);
  }

  @Post('reviews/:id/reject')
  @Roles(UserRole.REVIEWER, UserRole.ADMIN)
  @ApiOperation({ summary: '审核拒绝' })
  async rejectEntry(
    @Param('id', ParseIntPipe) id: number,
    @Body('comment') comment: string,
    @CurrentUser() user: User,
  ) {
    return this.adminService.rejectEntry(id, user.id, comment);
  }

  // Report Management
  @Get('reports')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: '获取举报列表' })
  @ApiQuery({ name: 'status', required: false, enum: ReportStatus })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  async getReports(
    @Query('status') status?: ReportStatus,
    @Query('page') page = 1,
    @Query('pageSize') pageSize = 20,
  ) {
    return this.adminService.getReports(status, page, pageSize);
  }

  @Post('reports/:id/handle')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: '处理举报' })
  async handleReport(
    @Param('id', ParseIntPipe) id: number,
    @Body('action') action: string,
    @Body('result') result: string,
    @CurrentUser() user: User,
  ) {
    return this.adminService.handleReport(id, user.id, action, result);
  }

  // User Management
  @Get('users')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: '获取用户列表' })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'role', required: false, enum: UserRole })
  @ApiQuery({ name: 'status', required: false, enum: UserStatus })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  async getUsers(
    @Query('search') search?: string,
    @Query('role') role?: UserRole,
    @Query('status') status?: UserStatus,
    @Query('page') page = 1,
    @Query('pageSize') pageSize = 20,
  ) {
    return this.adminService.getUsers(search, role, status, page, pageSize);
  }

  @Put('users/:id/status')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: '更新用户状态' })
  async updateUserStatus(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: User,
    @Body('status') status: UserStatus,
    @Body('mutedUntil') mutedUntil?: Date,
  ) {
    return this.adminService.updateUserStatus(id, user.id, status, mutedUntil);
  }

  @Put('users/:id/role')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: '更新用户角色' })
  async updateUserRole(
    @Param('id', ParseIntPipe) id: number,
    @Body('role') role: UserRole,
    @CurrentUser() user: User,
  ) {
    return this.adminService.updateUserRole(id, user.id, role);
  }

  // Statistics
  @Get('statistics')
  @Roles(UserRole.REVIEWER, UserRole.ADMIN)
  @ApiOperation({ summary: '获取统计数据' })
  async getStatistics() {
    return this.adminService.getStatistics();
  }

  @Get('statistics/trends')
  @Roles(UserRole.REVIEWER, UserRole.ADMIN)
  @ApiOperation({ summary: '获取趋势数据' })
  @ApiQuery({ name: 'days', required: false, type: Number })
  async getTrends(@Query('days') days = 7) {
    return this.adminService.getTrends(days);
  }

  @Get('statistics/distribution')
  @Roles(UserRole.REVIEWER, UserRole.ADMIN)
  @ApiOperation({ summary: '获取分布数据' })
  @ApiQuery({ name: 'type', required: false, enum: ['category', 'region', 'heritageStatus'] })
  async getDistribution(@Query('type') type: 'category' | 'region' | 'heritageStatus' = 'category') {
    return this.adminService.getDistribution(type);
  }
}
