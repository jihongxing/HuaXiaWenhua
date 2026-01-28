import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as ical from 'ical-generator';
import { Entry, ReviewStatus } from '../../database/entities/entry.entity';
import { Favorite } from '../../database/entities/favorite.entity';
import { SolarTerm } from '../../database/entities/solar-term.entity';
import { Region } from '../../database/entities/region.entity';
import { LunarService } from './lunar.service';

export interface CalendarEvent {
  uid: string;
  title: string;
  description: string;
  location?: string;
  url?: string;
  startDate: Date;
  endDate?: Date;
  categories?: string[];
  recurring?: boolean;
}

@Injectable()
export class IcalService {
  private readonly baseUrl: string;

  constructor(
    @InjectRepository(Entry)
    private entryRepository: Repository<Entry>,
    @InjectRepository(Favorite)
    private favoriteRepository: Repository<Favorite>,
    @InjectRepository(SolarTerm)
    private solarTermRepository: Repository<SolarTerm>,
    @InjectRepository(Region)
    private regionRepository: Repository<Region>,
    private lunarService: LunarService,
  ) {
    this.baseUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
  }

  /**
   * 生成 iCal 日历
   */
  generateCalendar(events: CalendarEvent[], calendarName: string): string {
    const calendar = ical.default({
      name: calendarName,
      prodId: { company: '华夏民俗', product: 'Folk Calendar', language: 'CN' },
      timezone: 'Asia/Shanghai',
      method: ical.ICalCalendarMethod.PUBLISH,
    });

    for (const event of events) {
      const calEvent = calendar.createEvent({
        id: event.uid,
        start: event.startDate,
        end: event.endDate || this.addDays(event.startDate, 1),
        summary: event.title,
        description: event.description,
        location: event.location,
        url: event.url,
        allDay: true,
      });

      if (event.categories?.length) {
        calEvent.categories(event.categories.map(c => ({ name: c })));
      }

      // 设置年度重复
      if (event.recurring !== false) {
        calEvent.repeating({
          freq: ical.ICalEventRepeatingFreq.YEARLY,
        });
      }
    }

    return calendar.toString();
  }

  /**
   * 将民俗条目转换为日历事件
   */
  entryToCalendarEvent(entry: Entry, year: number): CalendarEvent | null {
    const eventDate = this.calculateGregorianDate(entry, year);
    if (!eventDate) return null;

    const description = this.buildEventDescription(entry);

    return {
      uid: `entry-${entry.id}@folkculture.example.com`,
      title: entry.title,
      description,
      location: entry.regionPath || undefined,
      url: `${this.baseUrl}/entry/${entry.id}`,
      startDate: eventDate,
      categories: entry.category ? [entry.category.name] : [],
      recurring: true,
    };
  }

  /**
   * 计算民俗的公历日期
   */
  calculateGregorianDate(entry: Entry, year: number): Date | null {
    // 优先使用农历日期
    if (entry.lunarDate) {
      const parsed = this.lunarService.parseLunarDateString(entry.lunarDate);
      if (parsed) {
        return this.lunarService.lunarToGregorian(parsed.month, parsed.day, year);
      }
    }

    // 其次使用节气
    if (entry.solarTerm?.name) {
      return this.lunarService.getSolarTermDate(entry.solarTerm.name, year);
    }

    return null;
  }

  /**
   * 生成单个事件的 ics 文件
   */
  generateSingleEvent(entry: Entry, year?: number): string {
    const targetYear = year || new Date().getFullYear();
    const event = this.entryToCalendarEvent(entry, targetYear);
    
    if (!event) {
      // 如果无法计算日期，使用当前日期
      const now = new Date();
      return this.generateCalendar([{
        uid: `entry-${entry.id}@folkculture.example.com`,
        title: entry.title,
        description: this.buildEventDescription(entry),
        location: entry.regionPath || undefined,
        url: `${this.baseUrl}/entry/${entry.id}`,
        startDate: now,
        categories: entry.category ? [entry.category.name] : [],
        recurring: false,
      }], entry.title);
    }

    return this.generateCalendar([event], entry.title);
  }

  /**
   * 按地区获取条目并生成日历
   */
  async getCalendarByRegion(
    provinceId: number,
    cityId?: number,
    year?: number,
  ): Promise<{ calendar: string; name: string }> {
    const targetYear = year || new Date().getFullYear();
    
    const qb = this.entryRepository
      .createQueryBuilder('entry')
      .leftJoinAndSelect('entry.solarTerm', 'solarTerm')
      .leftJoinAndSelect('entry.category', 'category')
      .where('entry.reviewStatus = :status', { status: ReviewStatus.APPROVED })
      .andWhere('entry.provinceId = :provinceId', { provinceId })
      .andWhere('(entry.lunarDate IS NOT NULL OR entry.solarTermId IS NOT NULL)');

    if (cityId) {
      qb.andWhere('entry.cityId = :cityId', { cityId });
    }

    const entries = await qb.getMany();
    const regionName = await this.getRegionName(provinceId, cityId);
    const calendarName = `${regionName}民俗日历`;

    const events: CalendarEvent[] = [];
    for (const entry of entries) {
      const event = this.entryToCalendarEvent(entry, targetYear);
      if (event) {
        events.push(event);
      }
    }

    return {
      calendar: this.generateCalendar(events, calendarName),
      name: calendarName,
    };
  }

  /**
   * 按节气获取条目并生成日历
   */
  async getCalendarBySolarTerm(
    termId: number,
    year?: number,
  ): Promise<{ calendar: string; name: string }> {
    const targetYear = year || new Date().getFullYear();
    
    const entries = await this.entryRepository
      .createQueryBuilder('entry')
      .leftJoinAndSelect('entry.solarTerm', 'solarTerm')
      .leftJoinAndSelect('entry.category', 'category')
      .where('entry.reviewStatus = :status', { status: ReviewStatus.APPROVED })
      .andWhere('entry.solarTermId = :termId', { termId })
      .getMany();

    const termName = await this.getSolarTermName(termId);
    const calendarName = `${termName}民俗日历`;

    const events: CalendarEvent[] = [];
    for (const entry of entries) {
      const event = this.entryToCalendarEvent(entry, targetYear);
      if (event) {
        events.push(event);
      }
    }

    return {
      calendar: this.generateCalendar(events, calendarName),
      name: calendarName,
    };
  }

  /**
   * 获取单个条目的日历
   */
  async getCalendarByEntry(entryId: number, year?: number): Promise<{ calendar: string; name: string }> {
    const entry = await this.entryRepository.findOne({
      where: { id: entryId },
      relations: ['solarTerm', 'category'],
    });

    if (!entry) {
      throw new Error('条目不存在');
    }

    return {
      calendar: this.generateSingleEvent(entry, year),
      name: entry.title,
    };
  }

  /**
   * 获取用户收藏的日历
   */
  async getCalendarByFavorites(
    userId: number,
    year?: number,
  ): Promise<{ calendar: string; name: string }> {
    const targetYear = year || new Date().getFullYear();
    
    const favorites = await this.favoriteRepository
      .createQueryBuilder('favorite')
      .leftJoinAndSelect('favorite.entry', 'entry')
      .leftJoinAndSelect('entry.solarTerm', 'solarTerm')
      .leftJoinAndSelect('entry.category', 'category')
      .where('favorite.userId = :userId', { userId })
      .andWhere('entry.reviewStatus = :status', { status: ReviewStatus.APPROVED })
      .getMany();

    const calendarName = '我的收藏民俗日历';

    const events: CalendarEvent[] = [];
    for (const favorite of favorites) {
      if (favorite.entry) {
        const event = this.entryToCalendarEvent(favorite.entry, targetYear);
        if (event) {
          events.push(event);
        }
      }
    }

    return {
      calendar: this.generateCalendar(events, calendarName),
      name: calendarName,
    };
  }

  /**
   * 构建事件描述
   */
  private buildEventDescription(entry: Entry): string {
    const parts: string[] = [];
    
    if (entry.summary) {
      parts.push(entry.summary);
    }
    
    if (entry.lunarDate) {
      parts.push(`农历日期: ${entry.lunarDate}`);
    }
    
    if (entry.solarTerm?.name) {
      parts.push(`节气: ${entry.solarTerm.name}`);
    }
    
    if (entry.regionPath) {
      parts.push(`地点: ${entry.regionPath}`);
    }

    parts.push(`详情: ${this.baseUrl}/entry/${entry.id}`);

    return parts.join('\n');
  }

  /**
   * 获取地区名称
   */
  private async getRegionName(provinceId: number, cityId?: number): Promise<string> {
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
  private async getSolarTermName(termId: number): Promise<string> {
    const term = await this.solarTermRepository.findOne({ where: { id: termId } });
    return term?.name || '未知节气';
  }

  /**
   * 日期加天数
   */
  private addDays(date: Date, days: number): Date {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  }
}
