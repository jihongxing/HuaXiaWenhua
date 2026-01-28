import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ParseIntPipe,
  Req,
  Ip,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { Request } from 'express';
import type { Request as ExpressRequest } from 'express';
import { EntryService } from './entry.service';
import { CreateEntryDto, UpdateEntryDto, QueryEntryDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Public } from '../auth/decorators/public.decorator';
import { User } from '../../database/entities/user.entity';
import { IpLocationService } from '../base-data/ip-location.service';

@ApiTags('条目')
@Controller('entries')
export class EntryController {
  constructor(
    private readonly entryService: EntryService,
    private readonly ipLocationService: IpLocationService,
  ) {}

  @Public()
  @Get()
  @ApiOperation({ summary: '获取条目列表' })
  @ApiResponse({ status: 200, description: '成功' })
  async findAll(@Query() query: QueryEntryDto) {
    return this.entryService.findAll(query);
  }

  @Public()
  @Get('hot')
  @ApiOperation({ summary: '获取热门条目' })
  @ApiQuery({ name: 'period', required: false, enum: ['week', 'month', 'year'] })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getHotEntries(
    @Query('period') period: 'week' | 'month' | 'year' = 'week',
    @Query('limit') limit: number = 10,
  ) {
    return this.entryService.getHotEntries(period, limit);
  }

  @Public()
  @Get('nearby')
  @ApiOperation({ summary: '获取附近的民俗（基于IP定位）' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getNearbyEntries(
    @Req() req: any,
    @Query('limit') limit: number = 6,
  ) {
    // 获取客户端真实 IP（考虑代理）
    const ip = this.getClientIp(req);
    
    // 根据 IP 获取省份
    const location = this.ipLocationService.getProvinceByIp(ip);
    
    if (!location) {
      // 无法定位时返回全国热门
      return {
        located: false,
        provinceName: null,
        provinceId: null,
        entries: await this.entryService.getHotEntries('week', limit),
      };
    }

    // 获取该省份的民俗
    const entries = await this.entryService.getEntriesByProvince(location.provinceId, limit);
    
    return {
      located: true,
      provinceName: location.provinceName,
      provinceId: location.provinceId,
      entries,
    };
  }

  @Public()
  @Get('by-province/:provinceId')
  @ApiOperation({ summary: '按省份获取条目' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getEntriesByProvince(
    @Param('provinceId', ParseIntPipe) provinceId: number,
    @Query('limit') limit: number = 10,
  ) {
    return this.entryService.getEntriesByProvince(provinceId, limit);
  }

  @Public()
  @Get('by-solar-term/:solarTermId')
  @ApiOperation({ summary: '按节气获取条目' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  async getEntriesBySolarTerm(
    @Param('solarTermId', ParseIntPipe) solarTermId: number,
    @Query('page') page: number = 1,
    @Query('pageSize') pageSize: number = 20,
  ) {
    return this.entryService.getEntriesBySolarTerm(solarTermId, page, pageSize);
  }

  @Public()
  @Get('lunar-festivals')
  @ApiOperation({ summary: '获取农历节日列表' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  async getLunarFestivals(
    @Query('page') page: number = 1,
    @Query('pageSize') pageSize: number = 50,
  ) {
    return this.entryService.getLunarFestivals(page, pageSize);
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: '获取条目详情' })
  @ApiResponse({ status: 200, description: '成功' })
  async findById(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user?: User,
  ) {
    return this.entryService.findById(id, user?.id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '创建条目' })
  @ApiResponse({ status: 201, description: '创建成功' })
  async create(@Body() dto: CreateEntryDto, @CurrentUser() user: User) {
    const result = await this.entryService.create(dto, user.id);
    return { message: '创建成功，等待审核', data: result };
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '更新条目' })
  @ApiResponse({ status: 200, description: '更新成功' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateEntryDto,
    @CurrentUser() user: User,
  ) {
    const result = await this.entryService.update(id, dto, user.id);
    return { message: '更新成功，等待审核', data: result };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '删除条目' })
  @ApiResponse({ status: 200, description: '删除成功' })
  async delete(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: User) {
    return this.entryService.delete(id, user.id);
  }

  @Public()
  @Get(':id/revisions')
  @ApiOperation({ summary: '获取条目版本历史' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  async getRevisions(
    @Param('id', ParseIntPipe) id: number,
    @Query('page') page: number = 1,
    @Query('pageSize') pageSize: number = 20,
  ) {
    return this.entryService.getRevisions(id, page, pageSize);
  }

  @Public()
  @Get(':id/revisions/:revisionId')
  @ApiOperation({ summary: '获取版本详情' })
  async getRevisionDetail(
    @Param('id', ParseIntPipe) id: number,
    @Param('revisionId', ParseIntPipe) revisionId: number,
  ) {
    return this.entryService.getRevisionDetail(id, revisionId);
  }

  /**
   * 获取客户端真实 IP（考虑反向代理）
   */
  private getClientIp(req: Request): string {
    const forwarded = req.headers['x-forwarded-for'];
    if (forwarded) {
      const ips = (typeof forwarded === 'string' ? forwarded : forwarded[0]).split(',');
      return ips[0].trim();
    }
    const realIp = req.headers['x-real-ip'];
    if (realIp) {
      return typeof realIp === 'string' ? realIp : realIp[0];
    }
    return req.ip || req.socket.remoteAddress || '';
  }
}
