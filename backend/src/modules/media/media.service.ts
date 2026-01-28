import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Media, MediaType } from '../../database/entities/media.entity';
import { Entry } from '../../database/entities/entry.entity';

@Injectable()
export class MediaService {
  constructor(
    @InjectRepository(Media)
    private mediaRepository: Repository<Media>,
    @InjectRepository(Entry)
    private entryRepository: Repository<Entry>,
  ) {}

  async upload(
    file: Express.Multer.File,
    entryId: number,
    userId: number,
    data?: { title?: string; description?: string },
  ) {
    // 检查条目是否存在
    const entry = await this.entryRepository.findOne({ where: { id: entryId } });
    if (!entry) {
      throw new NotFoundException('条目不存在');
    }

    // 确定媒体类型
    const type = file.mimetype.startsWith('image/') ? MediaType.IMAGE :
                 file.mimetype.startsWith('video/') ? MediaType.VIDEO : MediaType.AUDIO;

    // 生成 URL（相对路径，确保以 /uploads 开头）
    let url = file.path.replace(/\\/g, '/');
    const uploadsIndex = url.indexOf('/uploads');
    if (uploadsIndex !== -1) {
      url = url.substring(uploadsIndex);
    } else {
      // 如果路径中没有 /uploads，手动构建
      const filename = file.filename || file.path.split(/[/\\]/).pop();
      const subDir = type === MediaType.IMAGE ? 'images' : type === MediaType.VIDEO ? 'videos' : 'others';
      url = `/uploads/${subDir}/${filename}`;
    }

    // 获取当前最大排序号
    const maxOrder = await this.mediaRepository
      .createQueryBuilder('media')
      .where('media.entryId = :entryId', { entryId })
      .select('MAX(media.orderNum)', 'max')
      .getRawOne();

    const media = this.mediaRepository.create({
      entryId,
      uploaderId: userId,
      type,
      url,
      title: data?.title || file.originalname,
      description: data?.description,
      fileSize: file.size,
      orderNum: (maxOrder?.max || 0) + 1,
    });

    const saved = await this.mediaRepository.save(media);

    return {
      id: saved.id,
      entryId: saved.entryId,
      type: saved.type,
      url: saved.url,
      thumbnailUrl: saved.thumbnailUrl,
      title: saved.title,
      description: saved.description,
      fileSize: saved.fileSize,
      createdAt: saved.createdAt,
    };
  }

  async getByEntry(entryId: number, type?: MediaType) {
    const qb = this.mediaRepository
      .createQueryBuilder('media')
      .leftJoinAndSelect('media.uploader', 'uploader')
      .where('media.entryId = :entryId', { entryId });

    if (type) {
      qb.andWhere('media.type = :type', { type });
    }

    const list = await qb.orderBy('media.orderNum', 'ASC').getMany();

    return list.map(m => ({
      id: m.id,
      entryId: m.entryId,
      type: m.type,
      url: m.url,
      thumbnailUrl: m.thumbnailUrl,
      title: m.title,
      description: m.description,
      fileSize: m.fileSize,
      width: m.width,
      height: m.height,
      duration: m.duration,
      uploader: m.uploader ? {
        id: m.uploader.id,
        nickname: m.uploader.nickname,
        avatar: m.uploader.avatarUrl,
      } : null,
      createdAt: m.createdAt,
    }));
  }

  async delete(id: number, userId: number, userRole?: string) {
    const media = await this.mediaRepository.findOne({
      where: { id },
      relations: ['uploader'],
    });

    if (!media) {
      throw new NotFoundException('媒体不存在');
    }

    const isAdmin = userRole === 'admin' || userRole === 'reviewer';
    if (media.uploaderId !== userId && !isAdmin) {
      throw new ForbiddenException('没有删除权限');
    }

    await this.mediaRepository.softDelete(id);
    return { message: '删除成功' };
  }

  async update(id: number, userId: number, data: { title?: string; description?: string }) {
    const media = await this.mediaRepository.findOne({ where: { id } });

    if (!media) {
      throw new NotFoundException('媒体不存在');
    }

    if (media.uploaderId !== userId) {
      throw new ForbiddenException('没有编辑权限');
    }

    if (data.title) media.title = data.title;
    if (data.description) media.description = data.description;

    await this.mediaRepository.save(media);

    return {
      id: media.id,
      title: media.title,
      description: media.description,
    };
  }

  async setAsCover(id: number, userId: number) {
    const media = await this.mediaRepository.findOne({ where: { id } });

    if (!media) {
      throw new NotFoundException('媒体不存在');
    }

    if (media.type !== MediaType.IMAGE) {
      throw new ForbiddenException('只有图片可以设为封面');
    }

    // 取消当前封面
    await this.mediaRepository.update(
      { entryId: media.entryId, isCover: true },
      { isCover: false },
    );

    // 设置新封面
    media.isCover = true;
    await this.mediaRepository.save(media);

    // 更新条目封面
    await this.entryRepository.update(media.entryId, {
      coverImageUrl: media.url,
    });

    return { message: '设置成功' };
  }
}
