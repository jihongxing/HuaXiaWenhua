import {
  Controller,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { VoteService } from './vote.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../../database/entities/user.entity';

@ApiTags('投票')
@Controller('entries')
export class VoteController {
  constructor(private readonly voteService: VoteService) {}

  @Post(':id/vote')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '投票' })
  @ApiResponse({ status: 200, description: '投票成功' })
  async vote(
    @Param('id', ParseIntPipe) id: number,
    @Body('voteType') voteType: 1 | -1,
    @CurrentUser() user: User,
  ) {
    const result = await this.voteService.vote(id, user.id, voteType);
    return { message: '投票成功', data: result };
  }

  @Delete(':id/vote')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '取消投票' })
  @ApiResponse({ status: 200, description: '取消成功' })
  async cancelVote(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: User,
  ) {
    const result = await this.voteService.cancelVote(id, user.id);
    return { message: '取消成功', data: result };
  }
}
