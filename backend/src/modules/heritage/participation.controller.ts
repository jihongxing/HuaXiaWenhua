import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { IsEnum, IsInt, IsOptional, IsString } from 'class-validator';
import { ParticipationService } from './participation.service';
import { HeritageAlgorithmService } from './heritage-algorithm.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Public } from '../auth/decorators/public.decorator';
import { User } from '../../database/entities/user.entity';
import { ParticipationType } from '../../database/entities/participation.entity';

// DTO for creating participation
class CreateParticipationDto {
  @IsInt()
  entryId: number;

  @IsEnum(ParticipationType)
  type: ParticipationType;

  @IsOptional()
  @IsInt()
  year?: number;

  @IsOptional()
  @IsString()
  note?: string;
}

@ApiTags('参与度')
@Controller('participation')
export class ParticipationController {
  constructor(
    private readonly participationService: ParticipationService,
    private readonly heritageAlgorithmService: HeritageAlgorithmService,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '添加参与记录（我参与过/我见过/我听说过）' })
  async addParticipation(
    @Body() dto: CreateParticipationDto,
    @CurrentUser() user: any,
  ) {
    return this.participationService.addParticipation(user.id, dto, user as User);
  }

  @Delete(':entryId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '删除参与记录' })
  async removeParticipation(
    @Param('entryId', ParseIntPipe) entryId: number,
    @CurrentUser() user: any,
  ) {
    return this.participationService.removeParticipation(user.id, entryId);
  }

  @Get('my/:entryId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取我对某条目的参与记录' })
  async getMyParticipation(
    @Param('entryId', ParseIntPipe) entryId: number,
    @CurrentUser() user: any,
  ) {
    return this.participationService.getUserParticipation(user.id, entryId);
  }

  @Public()
  @Get('stats/:entryId')
  @ApiOperation({ summary: '获取条目的参与统计' })
  async getEntryStats(@Param('entryId', ParseIntPipe) entryId: number) {
    return this.participationService.getEntryParticipationStats(entryId);
  }

  @Public()
  @Get('list/:entryId')
  @ApiOperation({ summary: '获取条目的参与者列表' })
  @ApiQuery({ name: 'type', required: false, enum: ['participated', 'witnessed', 'heard'] })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  async getEntryParticipants(
    @Param('entryId', ParseIntPipe) entryId: number,
    @Query('type') type?: string,
    @Query('page') page: number = 1,
    @Query('pageSize') pageSize: number = 20,
  ) {
    return this.participationService.getEntryParticipants(entryId, type as any, page, pageSize);
  }

  @Public()
  @Get('heritage/:entryId')
  @ApiOperation({ summary: '获取条目的传承状态详情（包含算法计算结果）' })
  async getHeritageDetails(@Param('entryId', ParseIntPipe) entryId: number) {
    return this.heritageAlgorithmService.getHeritageDetails(entryId);
  }

  @Post('compute/:entryId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '手动触发重新计算传承状态' })
  async computeHeritageStatus(@Param('entryId', ParseIntPipe) entryId: number): Promise<any> {
    return this.heritageAlgorithmService.computeHeritageStatus(entryId);
  }
}
