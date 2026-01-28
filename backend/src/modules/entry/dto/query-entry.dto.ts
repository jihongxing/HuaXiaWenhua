import { IsOptional, IsNumber, IsString, IsEnum, Min, Max } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ReviewStatus, HeritageStatus } from '../../../database/entities/entry.entity';

export enum SortBy {
  HEAT = 'heat',
  APPROVAL = 'approval',
  NEWEST = 'newest',
  VIEWS = 'views',
}

export class QueryEntryDto {
  @ApiPropertyOptional({ description: '关键词搜索' })
  @IsOptional()
  @IsString()
  keyword?: string;

  @ApiPropertyOptional({ description: '节气ID' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  solarTermId?: number;

  @ApiPropertyOptional({ description: '省份ID' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  provinceId?: number;

  @ApiPropertyOptional({ description: '城市ID' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  cityId?: number;

  @ApiPropertyOptional({ description: '区县ID' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  countyId?: number;

  @ApiPropertyOptional({ description: '分类ID' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  categoryId?: number;

  @ApiPropertyOptional({ enum: HeritageStatus, description: '传承状态' })
  @IsOptional()
  @IsEnum(HeritageStatus)
  heritageStatus?: HeritageStatus;

  @ApiPropertyOptional({ enum: ReviewStatus, description: '审核状态' })
  @IsOptional()
  @IsEnum(ReviewStatus)
  reviewStatus?: ReviewStatus;

  @ApiPropertyOptional({ enum: SortBy, default: SortBy.HEAT, description: '排序方式' })
  @IsOptional()
  @IsEnum(SortBy)
  sortBy?: SortBy = SortBy.HEAT;

  @ApiPropertyOptional({ default: 1, description: '页码' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ default: 20, description: '每页数量' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  pageSize?: number = 20;
}
