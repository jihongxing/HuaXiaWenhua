import {
  Controller,
  Get,
  Put,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  ParseIntPipe,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { UserService } from './user.service';
import { UpdateUserDto, ChangePasswordDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Public } from '../auth/decorators/public.decorator';
import { User } from '../../database/entities/user.entity';

@ApiTags('用户')
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取当前用户信息' })
  @ApiResponse({ status: 200, description: '成功' })
  async getCurrentUser(@CurrentUser() user: User) {
    const result = await this.userService.getCurrentUser(user.id);
    return { data: result };
  }

  @Put('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '更新当前用户信息' })
  @ApiResponse({ status: 200, description: '更新成功' })
  async updateUser(@CurrentUser() user: User, @Body() dto: UpdateUserDto) {
    const result = await this.userService.updateUser(user.id, dto);
    return { message: '更新成功', data: result };
  }

  @Put('me/password')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '修改密码' })
  @ApiResponse({ status: 200, description: '密码修改成功' })
  async changePassword(@CurrentUser() user: User, @Body() dto: ChangePasswordDto) {
    return this.userService.changePassword(user.id, dto);
  }

  @Post('me/avatar')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: '上传头像' })
  @ApiResponse({ status: 200, description: '上传成功' })
  async uploadAvatar(
    @CurrentUser() user: User,
    @UploadedFile() file: any,
  ) {
    // TODO: Upload to MinIO and get URL
    const avatarUrl = `/uploads/avatars/${user.id}_${Date.now()}.jpg`;
    const result = await this.userService.updateAvatar(user.id, avatarUrl);
    return { message: '上传成功', data: result };
  }

  @Get('me/entries')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取我的投稿列表' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  @ApiQuery({ name: 'status', required: false, type: String })
  async getMyEntries(
    @CurrentUser() user: User,
    @Query('page') page: number = 1,
    @Query('pageSize') pageSize: number = 20,
    @Query('status') status?: string,
  ) {
    const result = await this.userService.getUserEntries(user.id, page, pageSize, status);
    return { data: result };
  }

  @Get('me/favorites')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取我的收藏列表' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  async getMyFavorites(
    @CurrentUser() user: User,
    @Query('page') page: number = 1,
    @Query('pageSize') pageSize: number = 20,
  ) {
    const result = await this.userService.getUserFavorites(user.id, page, pageSize);
    return { data: result };
  }

  @Get('me/notifications')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取通知列表' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  async getNotifications(
    @CurrentUser() user: User,
    @Query('page') page: number = 1,
    @Query('pageSize') pageSize: number = 20,
  ) {
    const result = await this.userService.getNotifications(user.id, page, pageSize);
    return { data: result };
  }

  @Put('me/notifications/read')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '标记通知已读' })
  async markNotificationsRead(
    @CurrentUser() user: User,
    @Body('ids') ids?: number[],
  ) {
    return this.userService.markNotificationsRead(user.id, ids);
  }

  @Get('me/notifications/unread-count')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取未读通知数量' })
  async getUnreadCount(@CurrentUser() user: User) {
    const count = await this.userService.getUnreadNotificationCount(user.id);
    return { data: { count } };
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: '获取用户公开信息' })
  @ApiResponse({ status: 200, description: '成功' })
  async getPublicProfile(@Param('id', ParseIntPipe) id: number) {
    const result = await this.userService.getPublicProfile(id);
    return { data: result };
  }
}
