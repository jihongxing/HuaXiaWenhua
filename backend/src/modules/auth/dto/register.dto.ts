import { IsString, MinLength, MaxLength, Matches, IsOptional, IsEmail } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: '13800138000', description: '手机号' })
  @IsString()
  @Matches(/^1[3-9]\d{9}$/, { message: '请输入有效的手机号' })
  phone: string;

  @ApiPropertyOptional({ example: 'user@example.com', description: '邮箱（可选）' })
  @IsOptional()
  @IsEmail({}, { message: '请输入有效的邮箱地址' })
  email?: string;

  @ApiProperty({ example: 'password123', description: '密码，至少6位' })
  @IsString()
  @MinLength(6, { message: '密码至少6位' })
  @MaxLength(50, { message: '密码最多50位' })
  password: string;

  @ApiProperty({ example: '民俗爱好者', description: '用户昵称' })
  @IsString()
  @MinLength(2, { message: '昵称至少2个字符' })
  @MaxLength(50, { message: '昵称最多50个字符' })
  @Matches(/^[a-zA-Z0-9\u4e00-\u9fa5_-]+$/, { message: '昵称只能包含中英文、数字、下划线和连字符' })
  nickname: string;
}
