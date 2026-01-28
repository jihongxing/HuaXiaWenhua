import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../../database/entities/user.entity';
import { Entry, ReviewStatus } from '../../database/entities/entry.entity';
import { Favorite } from '../../database/entities/favorite.entity';
import { Notification } from '../../database/entities/notification.entity';
import { UpdateUserDto, ChangePasswordDto } from './dto';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Entry)
    private entryRepository: Repository<Entry>,
    @InjectRepository(Favorite)
    private favoriteRepository: Repository<Favorite>,
    @InjectRepository(Notification)
    private notificationRepository: Repository<Notification>,
  ) {}

  async findById(id: number): Promise<User | null> {
    return this.userRepository.findOne({
      where: { id },
      relations: ['hometownRegion'],
    });
  }

  async getCurrentUser(userId: number) {
    const user = await this.findById(userId);
    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    return this.formatUserResponse(user);
  }

  async updateUser(userId: number, dto: UpdateUserDto) {
    const user = await this.findById(userId);
    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    // Check nickname uniqueness if changed
    if (dto.nickname && dto.nickname !== user.nickname) {
      const existingNickname = await this.userRepository.findOne({
        where: { nickname: dto.nickname },
      });
      if (existingNickname) {
        throw new ConflictException('该昵称已被使用');
      }
    }

    // Update fields
    if (dto.nickname) user.nickname = dto.nickname;
    if (dto.bio !== undefined) user.bio = dto.bio;
    if (dto.hometownRegionId !== undefined) user.hometownRegionId = dto.hometownRegionId;

    await this.userRepository.save(user);

    return this.formatUserResponse(user);
  }

  async changePassword(userId: number, dto: ChangePasswordDto) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    // Verify old password
    const isPasswordValid = await bcrypt.compare(dto.oldPassword, user.passwordHash);
    if (!isPasswordValid) {
      throw new BadRequestException('当前密码错误');
    }

    // Hash new password
    const saltRounds = 10;
    user.passwordHash = await bcrypt.hash(dto.newPassword, saltRounds);
    await this.userRepository.save(user);

    return { message: '密码修改成功' };
  }

  async updateAvatar(userId: number, avatarUrl: string) {
    const user = await this.findById(userId);
    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    user.avatarUrl = avatarUrl;
    await this.userRepository.save(user);

    return { avatarUrl };
  }

  async getPublicProfile(userId: number) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['hometownRegion'],
    });

    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    return {
      id: user.id,
      nickname: user.nickname,
      avatar: user.avatarUrl,
      bio: user.bio,
      level: user.level,
      entryCount: user.entryCount,
      editCount: user.editCount,
      createdAt: user.createdAt,
    };
  }

  async getUserEntries(userId: number, page: number = 1, pageSize: number = 20, status?: string) {
    const query = this.entryRepository
      .createQueryBuilder('entry')
      .where('entry.authorId = :userId', { userId })
      .leftJoinAndSelect('entry.solarTerm', 'solarTerm')
      .leftJoinAndSelect('entry.category', 'category')
      .orderBy('entry.createdAt', 'DESC');

    if (status) {
      query.andWhere('entry.reviewStatus = :status', { status });
    }

    const [list, total] = await query
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    return {
      list: list.map(entry => ({
        id: entry.id,
        title: entry.title,
        summary: entry.summary,
        coverImage: entry.coverImageUrl,
        solarTerm: entry.solarTerm ? { id: entry.solarTerm.id, name: entry.solarTerm.name } : null,
        category: entry.category ? { id: entry.category.id, name: entry.category.name } : null,
        reviewStatus: entry.reviewStatus,
        viewCount: entry.viewCount,
        approvalRate: entry.approvalRate,
        createdAt: entry.createdAt,
      })),
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    };
  }

  async getUserFavorites(userId: number, page: number = 1, pageSize: number = 20) {
    const [favorites, total] = await this.favoriteRepository
      .createQueryBuilder('favorite')
      .where('favorite.userId = :userId', { userId })
      .leftJoinAndSelect('favorite.entry', 'entry')
      .leftJoinAndSelect('entry.solarTerm', 'solarTerm')
      .leftJoinAndSelect('entry.category', 'category')
      .andWhere('entry.reviewStatus = :status', { status: ReviewStatus.APPROVED })
      .orderBy('favorite.createdAt', 'DESC')
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    return {
      list: favorites.map(fav => ({
        id: fav.entry.id,
        title: fav.entry.title,
        summary: fav.entry.summary,
        coverImage: fav.entry.coverImageUrl,
        solarTerm: fav.entry.solarTerm ? { id: fav.entry.solarTerm.id, name: fav.entry.solarTerm.name } : null,
        category: fav.entry.category ? { id: fav.entry.category.id, name: fav.entry.category.name } : null,
        viewCount: fav.entry.viewCount,
        approvalRate: fav.entry.approvalRate,
        favoritedAt: fav.createdAt,
      })),
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    };
  }

  async getNotifications(userId: number, page: number = 1, pageSize: number = 20) {
    const [notifications, total] = await this.notificationRepository
      .createQueryBuilder('notification')
      .where('notification.userId = :userId', { userId })
      .orderBy('notification.createdAt', 'DESC')
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    return {
      list: notifications,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    };
  }

  async markNotificationsRead(userId: number, notificationIds?: number[]) {
    const query = this.notificationRepository
      .createQueryBuilder()
      .update(Notification)
      .set({ isRead: true })
      .where('userId = :userId', { userId });

    if (notificationIds && notificationIds.length > 0) {
      query.andWhere('id IN (:...ids)', { ids: notificationIds });
    }

    await query.execute();

    return { message: '标记已读成功' };
  }

  async getUnreadNotificationCount(userId: number): Promise<number> {
    return this.notificationRepository.count({
      where: { userId, isRead: false },
    });
  }

  private formatUserResponse(user: User) {
    return {
      id: user.id,
      email: user.email,
      nickname: user.nickname,
      avatar: user.avatarUrl,
      bio: user.bio,
      hometownRegion: user.hometownRegion,
      role: user.role,
      level: user.level,
      points: user.points,
      entryCount: user.entryCount,
      editCount: user.editCount,
      createdAt: user.createdAt,
    };
  }
}
