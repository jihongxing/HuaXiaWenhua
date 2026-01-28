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
  UseInterceptors,
  UploadedFile,
  ParseIntPipe,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { MediaService } from './media.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Public } from '../auth/decorators/public.decorator';
import { MediaType } from '../../database/entities/media.entity';
import { multerConfig } from './multer.config';

@ApiTags('媒体')
@Controller('media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post('upload')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @UseInterceptors(FileInterceptor('file', multerConfig))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: '上传媒体文件' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
        entryId: { type: 'number' },
        title: { type: 'string' },
        description: { type: 'string' },
      },
    },
  })
  async upload(
    @UploadedFile() file: Express.Multer.File,
    @Body('entryId') entryId: string,
    @Body('title') title: string,
    @Body('description') description: string,
    @CurrentUser('id') userId: number,
  ) {
    if (!file) {
      throw new BadRequestException('文件上传失败，请重试');
    }
    if (!entryId) {
      throw new BadRequestException('缺少条目ID');
    }

    return this.mediaService.upload(
      file,
      parseInt(entryId, 10),
      userId,
      { title, description },
    );
  }

  @Public()
  @Get('entry/:entryId')
  @ApiOperation({ summary: '获取条目的媒体列表' })
  async getByEntry(
    @Param('entryId', ParseIntPipe) entryId: number,
    @Query('type') type?: MediaType,
  ) {
    return this.mediaService.getByEntry(entryId, type);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '删除媒体' })
  async delete(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('id') userId: number,
    @CurrentUser('role') userRole: string,
  ) {
    return this.mediaService.delete(id, userId, userRole);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '更新媒体信息' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() data: { title?: string; description?: string },
    @CurrentUser('id') userId: number,
  ) {
    return this.mediaService.update(id, userId, data);
  }

  @Post(':id/set-cover')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '设置为封面' })
  async setAsCover(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('id') userId: number,
  ) {
    return this.mediaService.setAsCover(id, userId);
  }
}
