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
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { CommentService } from './comment.service';
import { CreateCommentDto, QueryCommentDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Public } from '../auth/decorators/public.decorator';
import { User } from '../../database/entities/user.entity';

@ApiTags('评论')
@Controller()
export class CommentController {
  constructor(private readonly commentService: CommentService) {}

  @Public()
  @Get('entries/:entryId/comments')
  @ApiOperation({ summary: '获取条目评论列表' })
  @ApiResponse({ status: 200, description: '成功' })
  async getComments(
    @Param('entryId', ParseIntPipe) entryId: number,
    @Query() query: QueryCommentDto,
    @CurrentUser() user?: User,
  ) {
    const result = await this.commentService.getComments(entryId, query, user?.id);
    return result;
  }

  @Post('entries/:entryId/comments')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '发表评论' })
  @ApiResponse({ status: 201, description: '发表成功' })
  async createComment(
    @Param('entryId', ParseIntPipe) entryId: number,
    @Body() dto: CreateCommentDto,
    @CurrentUser() user: User,
  ) {
    const result = await this.commentService.createComment(entryId, dto, user.id);
    return { message: '发表成功', data: result };
  }

  @Delete('comments/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '删除评论' })
  @ApiResponse({ status: 200, description: '删除成功' })
  async deleteComment(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: User,
  ) {
    return this.commentService.deleteComment(id, user.id);
  }

  @Post('comments/:id/like')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '点赞评论' })
  @ApiResponse({ status: 200, description: '点赞成功' })
  async likeComment(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: User,
  ) {
    const result = await this.commentService.likeComment(id, user.id);
    return { message: '点赞成功', data: result };
  }

  @Delete('comments/:id/like')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '取消点赞' })
  @ApiResponse({ status: 200, description: '取消成功' })
  async unlikeComment(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: User,
  ) {
    const result = await this.commentService.unlikeComment(id, user.id);
    return { message: '取消成功', data: result };
  }
}
