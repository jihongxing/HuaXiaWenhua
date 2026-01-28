import { IsString, IsNumber, IsOptional, MaxLength, Min, Max } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateEntryDto {
  @ApiPropertyOptional({ description: '标题', maxLength: 200 })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  title?: string;

  @ApiPropertyOptional({ description: '分类ID' })
  @IsOptional()
  @IsNumber()
  categoryId?: number;

  @ApiPropertyOptional({ description: '别名', maxLength: 500 })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  aliases?: string;

  @ApiPropertyOptional({ description: '摘要', maxLength: 200 })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  summary?: string;

  @ApiPropertyOptional({ description: '节气ID' })
  @IsOptional()
  @IsNumber()
  solarTermId?: number;

  @ApiPropertyOptional({ description: '农历日期', maxLength: 50 })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  lunarDate?: string;

  @ApiPropertyOptional({ description: '持续时间', maxLength: 100 })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  duration?: string;

  @ApiPropertyOptional({ description: '频率', maxLength: 50 })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  frequency?: string;

  @ApiPropertyOptional({ description: '省份ID' })
  @IsOptional()
  @IsNumber()
  provinceId?: number;

  @ApiPropertyOptional({ description: '城市ID' })
  @IsOptional()
  @IsNumber()
  cityId?: number;

  @ApiPropertyOptional({ description: '区县ID' })
  @IsOptional()
  @IsNumber()
  countyId?: number;

  @ApiPropertyOptional({ description: '乡镇ID' })
  @IsOptional()
  @IsNumber()
  townId?: number;

  @ApiPropertyOptional({ description: '具体位置', maxLength: 200 })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  specificLocation?: string;

  @ApiPropertyOptional({ description: '纬度' })
  @IsOptional()
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude?: number;

  @ApiPropertyOptional({ description: '经度' })
  @IsOptional()
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude?: number;

  @ApiPropertyOptional({ description: '子分类ID' })
  @IsOptional()
  @IsNumber()
  subCategoryId?: number;

  @ApiPropertyOptional({ description: '详细描述', maxLength: 10000 })
  @IsOptional()
  @IsString()
  @MaxLength(10000)
  description?: string;

  @ApiPropertyOptional({ description: '文化意义', maxLength: 5000 })
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  culturalMeaning?: string;

  @ApiPropertyOptional({ description: '历史起源', maxLength: 5000 })
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  historicalOrigin?: string;

  @ApiPropertyOptional({ description: '相关传说', maxLength: 5000 })
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  relatedLegends?: string;

  @ApiPropertyOptional({ description: '禁忌', maxLength: 2000 })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  taboos?: string;

  @ApiPropertyOptional({ description: '传承状态' })
  @IsOptional()
  @IsString()
  heritageStatus?: string;

  @ApiPropertyOptional({ description: '最后举办年份' })
  @IsOptional()
  @IsNumber()
  @Min(1900)
  @Max(2100)
  lastHeldYear?: number;

  @ApiPropertyOptional({ description: '参与规模', maxLength: 100 })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  participantScale?: string;

  @ApiPropertyOptional({ description: '保护级别' })
  @IsOptional()
  @IsString()
  protectionLevel?: string;

  @ApiPropertyOptional({ description: '编辑摘要', maxLength: 200 })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  editSummary?: string;
}
