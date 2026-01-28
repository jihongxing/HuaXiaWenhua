import { Controller, Post, Body, HttpCode, HttpStatus, Res, Req } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import type { Response, Request } from 'express';
import { AuthService } from './auth.service';
import { LoginDto, RegisterDto } from './dto';
import { Public } from './decorators/public.decorator';

@ApiTags('认证 (Cookie版本)')
@Controller('auth/cookie')
export class AuthCookieController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '用户登录 (使用Cookie)' })
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.authService.login(dto);
    
    // 设置HttpOnly Cookie
    response.cookie('access_token', result.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7天
    });

    // 不返回token，只返回用户信息
    const { token, ...userInfo } = result;
    
    return {
      message: '登录成功',
      data: userInfo,
    };
  }

  @Public()
  @Post('register')
  @ApiOperation({ summary: '用户注册 (使用Cookie)' })
  async register(
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.authService.register(dto);
    
    // 设置HttpOnly Cookie
    response.cookie('access_token', result.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    const { token, ...userInfo } = result;
    
    return {
      message: '注册成功',
      data: userInfo,
    };
  }

  @Public()
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '用户登出 (清除Cookie)' })
  async logout(@Res({ passthrough: true }) response: Response) {
    response.clearCookie('access_token');
    
    return {
      message: '登出成功',
    };
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '刷新Token (使用Cookie)' })
  async refresh(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const token = request.cookies['access_token'];
    
    if (!token) {
      return {
        message: '未登录',
      };
    }

    // 这里可以实现token刷新逻辑
    // 暂时返回当前token
    response.cookie('access_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return {
      message: 'Token已刷新',
    };
  }
}
