import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User, UserStatus } from '../../database/entities/user.entity';
import { RegisterDto, LoginDto, ForgotPasswordDto, ResetPasswordDto } from './dto';
import { ConfigService } from '@nestjs/config';
import { PasswordResetService } from './password-reset.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private jwtService: JwtService,
    private configService: ConfigService,
    private passwordResetService: PasswordResetService,
  ) {}

  async register(dto: RegisterDto) {
    const existingPhone = await this.userRepository.findOne({
      where: { phone: dto.phone },
    });
    if (existingPhone) {
      throw new ConflictException('该手机号已被注册');
    }

    const existingNickname = await this.userRepository.findOne({
      where: { nickname: dto.nickname },
    });
    if (existingNickname) {
      throw new ConflictException('该昵称已被使用');
    }

    if (dto.email) {
      const existingEmail = await this.userRepository.findOne({
        where: { email: dto.email },
      });
      if (existingEmail) {
        throw new ConflictException('该邮箱已被注册');
      }
    }

    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(dto.password, saltRounds);

    const user = this.userRepository.create({
      phone: dto.phone,
      email: dto.email,
      passwordHash,
      nickname: dto.nickname,
    });

    await this.userRepository.save(user);
    const token = this.generateToken(user);

    return {
      id: user.id,
      phone: user.phone,
      email: user.email,
      nickname: user.nickname,
      avatar: user.avatarUrl,
      role: user.role,
      token,
      expiresIn: this.configService.get<number>('jwt.expiresIn'),
    };
  }

  async login(dto: LoginDto) {
    const user = await this.userRepository.findOne({
      where: { phone: dto.phone },
    });

    if (!user) {
      throw new UnauthorizedException('手机号或密码错误');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('手机号或密码错误');
    }

    if (user.status === UserStatus.BANNED) {
      throw new UnauthorizedException('账号已被封禁');
    }

    user.lastLoginAt = new Date();
    await this.userRepository.save(user);

    const token = this.generateToken(user);

    return {
      id: user.id,
      phone: user.phone,
      email: user.email,
      nickname: user.nickname,
      avatar: user.avatarUrl,
      role: user.role,
      level: user.level,
      points: user.points,
      token,
      expiresIn: this.configService.get<number>('jwt.expiresIn'),
    };
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const user = await this.userRepository.findOne({
      where: { phone: dto.phone },
    });

    if (!user) {
      return { message: '如果该手机号已注册，您将收到重置密码的短信' };
    }

    const resetToken = await this.passwordResetService.createResetToken(dto.phone);

    if (process.env.NODE_ENV === 'development') {
      console.log(`Password reset token for ${dto.phone}: ${resetToken}`);
    }

    return { message: '如果该手机号已注册，您将收到重置密码的短信' };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const phone = await this.passwordResetService.consumeResetToken(dto.token);

    if (!phone) {
      throw new BadRequestException('无效或过期的重置令牌');
    }

    const user = await this.userRepository.findOne({ where: { phone } });
    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    const saltRounds = 10;
    user.passwordHash = await bcrypt.hash(dto.password, saltRounds);
    await this.userRepository.save(user);

    return { message: '密码重置成功' };
  }

  async validateUser(userId: number): Promise<User | null> {
    return this.userRepository.findOne({ where: { id: userId } });
  }

  private generateToken(user: User): string {
    const payload = {
      sub: user.id,
      phone: user.phone,
      role: user.role,
    };
    return this.jwtService.sign(payload);
  }
}
