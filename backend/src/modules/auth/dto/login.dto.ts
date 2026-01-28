import { IsString, MinLength, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ example: '13800138000', description: '手机号' })
  @IsString()
  @Matches(/^1[3-9]\d{9}$/, { message: '请输入有效的手机号' })
  phone: string;

  @ApiProperty({ example: 'password123', description: '密码' })
  @IsString()
  @MinLength(6, { message: '密码至少6位' })
  password: string;
}
