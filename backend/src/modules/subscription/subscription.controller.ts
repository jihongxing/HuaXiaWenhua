import {
  Controller,
  Get,
  Param,
  Query,
  Res,
  ParseIntPipe,
  UseGuards,
  NotFoundException,
} from '@nestjs/common';
import type { Response } from 'express';
import { RssService } from './rss.service';
import { IcalService } from './ical.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Public } from '../auth/decorators/public.decorator';

@Controller()
export class SubscriptionController {
  private readonly apiBaseUrl: string;

  constructor(
    private readonly rssService: RssService,
    private readonly icalService: IcalService,
  ) {
    this.apiBaseUrl = process.env.API_BASE_URL || 'http://localhost:3000/api/v1';
  }

  // ==================== RSS Endpoints ====================

  /**
   * 最新民俗 RSS
   */
  @Public()
  @Get('rss/latest')
  async getRssLatest(
    @Query('limit') limit: number = 20,
    @Res() res: any,
  ) {
    const entries = await this.rssService.getLatestEntries(Math.min(limit, 50));
    
    const xml = this.rssService.generateRssFeed({
      title: '华夏民俗 - 最新更新',
      description: '华夏民俗文化平台最新发布的民俗内容',
      feedUrl: `${this.apiBaseUrl}/rss/latest`,
      siteUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
    }, entries);

    this.sendRssResponse(res, xml);
  }

  /**
   * 热门民俗 RSS
   */
  @Public()
  @Get('rss/hot')
  async getRssHot(
    @Query('limit') limit: number = 20,
    @Res() res: any,
  ) {
    const entries = await this.rssService.getHotEntries(Math.min(limit, 50));
    
    const xml = this.rssService.generateRssFeed({
      title: '华夏民俗 - 热门民俗',
      description: '华夏民俗文化平台热门民俗内容',
      feedUrl: `${this.apiBaseUrl}/rss/hot`,
      siteUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
    }, entries);

    this.sendRssResponse(res, xml);
  }

  /**
   * 按省份 RSS
   */
  @Public()
  @Get('rss/region/:provinceId')
  async getRssByProvince(
    @Param('provinceId', ParseIntPipe) provinceId: number,
    @Query('limit') limit: number = 20,
    @Res() res: any,
  ) {
    const entries = await this.rssService.getEntriesByRegion(provinceId, undefined, Math.min(limit, 50));
    const regionName = await this.rssService.getRegionName(provinceId);
    
    const xml = this.rssService.generateRssFeed({
      title: `华夏民俗 - ${regionName}民俗`,
      description: `${regionName}地区的民俗文化内容`,
      feedUrl: `${this.apiBaseUrl}/rss/region/${provinceId}`,
      siteUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
    }, entries);

    this.sendRssResponse(res, xml);
  }

  /**
   * 按城市 RSS
   */
  @Public()
  @Get('rss/region/:provinceId/:cityId')
  async getRssByCity(
    @Param('provinceId', ParseIntPipe) provinceId: number,
    @Param('cityId', ParseIntPipe) cityId: number,
    @Query('limit') limit: number = 20,
    @Res() res: any,
  ) {
    const entries = await this.rssService.getEntriesByRegion(provinceId, cityId, Math.min(limit, 50));
    const regionName = await this.rssService.getRegionName(provinceId, cityId);
    
    const xml = this.rssService.generateRssFeed({
      title: `华夏民俗 - ${regionName}民俗`,
      description: `${regionName}地区的民俗文化内容`,
      feedUrl: `${this.apiBaseUrl}/rss/region/${provinceId}/${cityId}`,
      siteUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
    }, entries);

    this.sendRssResponse(res, xml);
  }

  /**
   * 按节气 RSS
   */
  @Public()
  @Get('rss/solar-term/:termId')
  async getRssBySolarTerm(
    @Param('termId', ParseIntPipe) termId: number,
    @Query('limit') limit: number = 20,
    @Res() res: any,
  ) {
    const entries = await this.rssService.getEntriesBySolarTerm(termId, Math.min(limit, 50));
    const termName = await this.rssService.getSolarTermName(termId);
    
    const xml = this.rssService.generateRssFeed({
      title: `华夏民俗 - ${termName}民俗`,
      description: `${termName}节气相关的民俗文化内容`,
      feedUrl: `${this.apiBaseUrl}/rss/solar-term/${termId}`,
      siteUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
    }, entries);

    this.sendRssResponse(res, xml);
  }

  /**
   * 按分类 RSS
   */
  @Public()
  @Get('rss/category/:categoryId')
  async getRssByCategory(
    @Param('categoryId', ParseIntPipe) categoryId: number,
    @Query('limit') limit: number = 20,
    @Res() res: any,
  ) {
    const entries = await this.rssService.getEntriesByCategory(categoryId, Math.min(limit, 50));
    const categoryName = await this.rssService.getCategoryName(categoryId);
    
    const xml = this.rssService.generateRssFeed({
      title: `华夏民俗 - ${categoryName}`,
      description: `${categoryName}类别的民俗文化内容`,
      feedUrl: `${this.apiBaseUrl}/rss/category/${categoryId}`,
      siteUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
    }, entries);

    this.sendRssResponse(res, xml);
  }

  // ==================== iCal Endpoints ====================

  /**
   * 按省份日历
   */
  @Public()
  @Get('ical/region/:provinceId')
  async getIcalByProvince(
    @Param('provinceId', ParseIntPipe) provinceId: number,
    @Res() res: any,
    @Query('year') year?: number,
  ) {
    const { calendar, name } = await this.icalService.getCalendarByRegion(provinceId, undefined, year);
    this.sendIcalResponse(res, calendar, name);
  }

  /**
   * 按城市日历
   */
  @Public()
  @Get('ical/region/:provinceId/:cityId')
  async getIcalByCity(
    @Param('provinceId', ParseIntPipe) provinceId: number,
    @Param('cityId', ParseIntPipe) cityId: number,
    @Res() res: any,
    @Query('year') year?: number,
  ) {
    const { calendar, name } = await this.icalService.getCalendarByRegion(provinceId, cityId, year);
    this.sendIcalResponse(res, calendar, name);
  }

  /**
   * 按节气日历
   */
  @Public()
  @Get('ical/solar-term/:termId')
  async getIcalBySolarTerm(
    @Param('termId', ParseIntPipe) termId: number,
    @Res() res: any,
    @Query('year') year?: number,
  ) {
    const { calendar, name } = await this.icalService.getCalendarBySolarTerm(termId, year);
    this.sendIcalResponse(res, calendar, name);
  }

  /**
   * 单个条目日历
   */
  @Public()
  @Get('ical/entry/:entryId')
  async getIcalByEntry(
    @Param('entryId', ParseIntPipe) entryId: number,
    @Res() res: any,
    @Query('year') year?: number,
  ) {
    try {
      const { calendar, name } = await this.icalService.getCalendarByEntry(entryId, year);
      this.sendIcalResponse(res, calendar, name);
    } catch (error) {
      throw new NotFoundException('条目不存在');
    }
  }

  /**
   * 用户收藏日历（需要认证）
   */
  @Get('ical/favorites')
  @UseGuards(JwtAuthGuard)
  async getIcalByFavorites(
    @CurrentUser('id') userId: number,
    @Res() res: any,
    @Query('year') year?: number,
  ) {
    const { calendar, name } = await this.icalService.getCalendarByFavorites(userId, year);
    this.sendIcalResponse(res, calendar, name);
  }

  // ==================== Helper Methods ====================

  /**
   * 发送 RSS 响应
   */
  private sendRssResponse(res: Response, xml: string) {
    res.set({
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300', // 5 minutes cache
    });
    res.send(xml);
  }

  /**
   * 发送 iCal 响应
   */
  private sendIcalResponse(res: Response, calendar: string, filename: string) {
    res.set({
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `attachment; filename="${encodeURIComponent(filename)}.ics"`,
      'Cache-Control': 'public, max-age=3600', // 1 hour cache
    });
    res.send(calendar);
  }
}
