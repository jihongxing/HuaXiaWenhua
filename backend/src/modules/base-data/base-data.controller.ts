import { Controller, Get, Param, Query, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { BaseDataService } from './base-data.service';
import { Public } from '../auth/decorators/public.decorator';

@ApiTags('基础数据')
@Controller()
export class BaseDataController {
  constructor(private readonly baseDataService: BaseDataService) {}

  // Solar Terms
  @Public()
  @Get('solar-terms')
  @ApiOperation({ summary: '获取所有节气' })
  @ApiResponse({ status: 200, description: '成功' })
  async getAllSolarTerms() {
    return this.baseDataService.getAllSolarTerms();
  }

  @Public()
  @Get('solar-terms/current')
  @ApiOperation({ summary: '获取当前节气' })
  @ApiResponse({ status: 200, description: '成功' })
  async getCurrentSolarTerm() {
    return this.baseDataService.getCurrentSolarTerm();
  }

  @Public()
  @Get('solar-terms/:id')
  @ApiOperation({ summary: '获取节气详情' })
  @ApiResponse({ status: 200, description: '成功' })
  async getSolarTermById(@Param('id', ParseIntPipe) id: number) {
    return this.baseDataService.getSolarTermById(id);
  }

  // Regions
  @Public()
  @Get('regions')
  @ApiOperation({ summary: '获取地域列表' })
  @ApiQuery({ name: 'parentId', required: false, type: Number })
  @ApiQuery({ name: 'level', required: false, type: Number })
  @ApiResponse({ status: 200, description: '成功' })
  async getRegions(
    @Query('parentId') parentId?: number,
    @Query('level') level?: number,
  ) {
    return this.baseDataService.getRegions(parentId, level);
  }

  @Public()
  @Get('regions/tree')
  @ApiOperation({ summary: '获取地域树' })
  @ApiResponse({ status: 200, description: '成功' })
  async getRegionTree() {
    return this.baseDataService.getRegionTree();
  }

  @Public()
  @Get('regions/:id')
  @ApiOperation({ summary: '获取地域详情' })
  @ApiResponse({ status: 200, description: '成功' })
  async getRegionById(@Param('id', ParseIntPipe) id: number) {
    return this.baseDataService.getRegionById(id);
  }

  // Categories
  @Public()
  @Get('categories')
  @ApiOperation({ summary: '获取所有分类' })
  @ApiResponse({ status: 200, description: '成功' })
  async getAllCategories() {
    return this.baseDataService.getAllCategories();
  }

  @Public()
  @Get('categories/:id')
  @ApiOperation({ summary: '获取分类详情' })
  @ApiResponse({ status: 200, description: '成功' })
  async getCategoryById(@Param('id', ParseIntPipe) id: number) {
    return this.baseDataService.getCategoryById(id);
  }
}
