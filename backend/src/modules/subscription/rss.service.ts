import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import RSS from 'rss';
import { Entry, ReviewStatus } from '../../database/entities/entry.entity';
import { SolarTerm } from '../../database/entities/solar-term.entity';
import { Category } from '../../database/entities/category.entity';
import { Region } from '../../database/entities/region.entity';

export interface RssFeedOptions {
  title: string;
  description: string;
  feedUrl: string;
  siteUrl: string;
  language?: string;
}

@Injectable()
export class RssService {
  private readonly baseUrl: string;

  constructor(
    @InjectRepository(Entry)
    private entryRepository: Repository<Entry>,
    @InjectRepository(SolarTerm)
    private solarTermRepository: Repository<SolarTerm>,
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
    @InjectRepository(Region)
    private regionRepository: Repository<Region>,
  ) {
    this.baseUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
  }

  /**
   * 生成 RSS Feed
   */
  generateRssFeed(options: RssFeedOptions, entries: Entry[]): string {
    const feed = new RSS({
      title: options.title,
      description: options.description,
      feed_url: options.feedUrl,
      site_url: options.siteUrl,
      language: options.language || 'zh-CN',
      pubDate: new Date(),
      ttl: 60,
      custom_namespaces: {
        atom: 'http://www.w3.org/2005/Atom',
      },
    });

    for (const entry of entries) {
      feed.item(this.formatEntryToRssItem(entry));
    }

    return feed.xml({ indent: true });
  }

  /**
   * 格式化条目为 RSS Item
   */
  private formatEntryToRssItem(entry: Entry): RSS.ItemOptions {
    const entryUrl = `${this.baseUrl}/entry/${entry.id}`;
    
    return {
      title: entry.title,
      description: this.truncateText(entry.summary || entry.description || '', 300),
      url: entryUrl,
      guid: entryUrl,
      categories: entry.category ? [entry.category.name] : [],
      date: entry.publishedAt || entry.createdAt,
      enclosure: entry.coverImageUrl ? {
        url: entry.coverImageUrl,
        type: 'image/jpeg',
      } : undefined,
      custom_elements: [
        { 'atom:link': { _attr: { href: entryUrl, rel: 'alternate' } } },
        entry.regionPath ? { location: entry.regionPath } : null,
        entry.solarTerm ? { solarTerm: entry.solarTerm.name } : null,
      ].filter(Boolean),
    };
  }

  /**
   * 获取最新条目
   */
  async getLatestEntries(limit: number = 20): Promise<Entry[]> {
    return this.entryRepository
      .createQueryBuilder('entry')
      .leftJoinAndSelect('entry.solarTerm', 'solarTerm')
      .leftJoinAndSelect('entry.category', 'category')
      .where('entry.reviewStatus = :status', { status: ReviewStatus.APPROVED })
      .orderBy('entry.publishedAt', 'DESC')
      .limit(limit)
      .getMany();
  }

  /**
   * 获取热门条目
   */
  async getHotEntries(limit: number = 20): Promise<Entry[]> {
    return this.entryRepository
      .createQueryBuilder('entry')
      .leftJoinAndSelect('entry.solarTerm', 'solarTerm')
      .leftJoinAndSelect('entry.category', 'category')
      .where('entry.reviewStatus = :status', { status: ReviewStatus.APPROVED })
      .orderBy('entry.heatScore', 'DESC')
      .limit(limit)
      .getMany();
  }

  /**
   * 按地区获取条目
   */
  async getEntriesByRegion(
    provinceId: number,
    cityId?: number,
    limit: number = 20,
  ): Promise<Entry[]> {
    const qb = this.entryRepository
      .createQueryBuilder('entry')
      .leftJoinAndSelect('entry.solarTerm', 'solarTerm')
      .leftJoinAndSelect('entry.category', 'category')
      .where('entry.reviewStatus = :status', { status: ReviewStatus.APPROVED })
      .andWhere('entry.provinceId = :provinceId', { provinceId });

    if (cityId) {
      qb.andWhere('entry.cityId = :cityId', { cityId });
    }

    return qb
      .orderBy('entry.publishedAt', 'DESC')
      .limit(limit)
      .getMany();
  }

  /**
   * 按节气获取条目
   */
  async getEntriesBySolarTerm(termId: number, limit: number = 20): Promise<Entry[]> {
    return this.entryRepository
      .createQueryBuilder('entry')
      .leftJoinAndSelect('entry.solarTerm', 'solarTerm')
      .leftJoinAndSelect('entry.category', 'category')
      .where('entry.reviewStatus = :status', { status: ReviewStatus.APPROVED })
      .andWhere('entry.solarTermId = :termId', { termId })
      .orderBy('entry.publishedAt', 'DESC')
      .limit(limit)
      .getMany();
  }

  /**
   * 按分类获取条目
   */
  async getEntriesByCategory(categoryId: number, limit: number = 20): Promise<Entry[]> {
    return this.entryRepository
      .createQueryBuilder('entry')
      .leftJoinAndSelect('entry.solarTerm', 'solarTerm')
      .leftJoinAndSelect('entry.category', 'category')
      .where('entry.reviewStatus = :status', { status: ReviewStatus.APPROVED })
      .andWhere('entry.categoryId = :categoryId', { categoryId })
      .orderBy('entry.publishedAt', 'DESC')
      .limit(limit)
      .getMany();
  }

  /**
   * 获取地区名称
   */
  async getRegionName(provinceId: number, cityId?: number): Promise<string> {
    const province = await this.regionRepository.findOne({ where: { id: provinceId } });
    if (!province) return '未知地区';

    if (cityId) {
      const city = await this.regionRepository.findOne({ where: { id: cityId } });
      return city ? `${province.name}${city.name}` : province.name;
    }

    return province.name;
  }

  /**
   * 获取节气名称
   */
  async getSolarTermName(termId: number): Promise<string> {
    const term = await this.solarTermRepository.findOne({ where: { id: termId } });
    return term?.name || '未知节气';
  }

  /**
   * 获取分类名称
   */
  async getCategoryName(categoryId: number): Promise<string> {
    const category = await this.categoryRepository.findOne({ where: { id: categoryId } });
    return category?.name || '未知分类';
  }

  /**
   * 截断文本
   */
  private truncateText(text: string, maxLength: number): string {
    if (!text) return '';
    // 移除 HTML 标签
    const plainText = text.replace(/<[^>]*>/g, '');
    if (plainText.length <= maxLength) return plainText;
    return plainText.substring(0, maxLength) + '...';
  }
}
