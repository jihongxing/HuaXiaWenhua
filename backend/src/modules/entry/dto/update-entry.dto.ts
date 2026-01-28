import { PartialType } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { CreateEntryDto } from './create-entry.dto';

export class UpdateEntryDto extends PartialType(CreateEntryDto) {
  @ApiPropertyOptional({ description: '编辑说明' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  editSummary?: string;
}
