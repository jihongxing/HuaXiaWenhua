import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { SolarTerm } from '../../database/entities/solar-term.entity';
import { Region } from '../../database/entities/region.entity';
import { Category } from '../../database/entities/category.entity';

@Injectable()
export class BaseDataService {
  constructor(
    @InjectRepository(SolarTerm)
    private solarTermRepository: Repository<SolarTerm>,
    @InjectRepository(Region)
    private regionRepository: Repository<Region>,
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
  ) {}

  // Solar Terms
  async getAllSolarTerms() {
    return this.solarTermRepository.find({
      order: { orderNum: 'ASC' },
    });
  }

  async getCurrentSolarTerm() {
    const now = new Date();
    const month = now.getMonth() + 1;
    const day = now.getDate();
    
    // Approximate solar term calculation
    const solarTermDates = [
      { order: 1, month: 2, day: 4 },   // 立春
      { order: 2, month: 2, day: 19 },  // 雨水
      { order: 3, month: 3, day: 6 },   // 惊蛰
      { order: 4, month: 3, day: 21 },  // 春分
      { order: 5, month: 4, day: 5 },   // 清明
      { order: 6, month: 4, day: 20 },  // 谷雨
      { order: 7, month: 5, day: 6 },   // 立夏
      { order: 8, month: 5, day: 21 },  // 小满
      { order: 9, month: 6, day: 6 },   // 芒种
      { order: 10, month: 6, day: 21 }, // 夏至
      { order: 11, month: 7, day: 7 },  // 小暑
      { order: 12, month: 7, day: 23 }, // 大暑
      { order: 13, month: 8, day: 8 },  // 立秋
      { order: 14, month: 8, day: 23 }, // 处暑
      { order: 15, month: 9, day: 8 },  // 白露
      { order: 16, month: 9, day: 23 }, // 秋分
      { order: 17, month: 10, day: 8 }, // 寒露
      { order: 18, month: 10, day: 24 },// 霜降
      { order: 19, month: 11, day: 8 }, // 立冬
      { order: 20, month: 11, day: 22 },// 小雪
      { order: 21, month: 12, day: 7 }, // 大雪
      { order: 22, month: 12, day: 22 },// 冬至
      { order: 23, month: 1, day: 6 },  // 小寒
      { order: 24, month: 1, day: 20 }, // 大寒
    ];

    let currentOrder = 24; // Default to 大寒
    for (let i = 0; i < solarTermDates.length; i++) {
      const term = solarTermDates[i];
      const nextTerm = solarTermDates[(i + 1) % 24];
      
      if (month === term.month && day >= term.day) {
        if (nextTerm.month === term.month) {
          if (day < nextTerm.day) {
            currentOrder = term.order;
            break;
          }
        } else {
          currentOrder = term.order;
          break;
        }
      } else if (month === term.month && day < term.day && i > 0) {
        currentOrder = solarTermDates[i - 1].order;
        break;
      }
    }

    const currentTerm = await this.solarTermRepository.findOne({
      where: { orderNum: currentOrder },
    });

    const nextOrder = currentOrder === 24 ? 1 : currentOrder + 1;
    const nextTerm = await this.solarTermRepository.findOne({
      where: { orderNum: nextOrder },
    });

    return {
      current: currentTerm,
      next: nextTerm,
    };
  }

  async getSolarTermById(id: number) {
    const term = await this.solarTermRepository.findOne({ where: { id } });
    if (!term) {
      throw new NotFoundException('节气不存在');
    }
    return term;
  }

  // Regions
  async getRegions(parentId?: number, level?: number) {
    const where: any = {};
    
    if (parentId !== undefined) {
      where.parentId = parentId || IsNull();
    } else if (level !== undefined) {
      where.level = level;
    } else {
      where.parentId = IsNull();
    }

    return this.regionRepository.find({
      where,
      order: { code: 'ASC' },
    });
  }

  async getRegionTree() {
    const provinces = await this.regionRepository.find({
      where: { level: 1 },
      order: { code: 'ASC' },
    });

    const result = await Promise.all(
      provinces.map(async (province) => {
        const cities = await this.regionRepository.find({
          where: { parentId: province.id },
          order: { code: 'ASC' },
        });

        return {
          ...province,
          children: await Promise.all(
            cities.map(async (city) => {
              const counties = await this.regionRepository.find({
                where: { parentId: city.id },
                order: { code: 'ASC' },
              });
              return {
                ...city,
                children: counties,
              };
            }),
          ),
        };
      }),
    );

    return result;
  }

  async getRegionById(id: number) {
    const region = await this.regionRepository.findOne({ where: { id } });
    if (!region) {
      throw new NotFoundException('地域不存在');
    }
    return region;
  }

  async getRegionPath(regionId: number): Promise<string> {
    const paths: string[] = [];
    let currentId: number | null = regionId;

    while (currentId) {
      const region = await this.regionRepository.findOne({ where: { id: currentId } });
      if (!region) break;
      paths.unshift(region.name);
      currentId = region.parentId;
    }

    return paths.join('/');
  }

  // Categories
  async getAllCategories() {
    return this.categoryRepository.find({
      where: { parentId: IsNull() },
      relations: ['children'],
      order: { orderNum: 'ASC' },
    });
  }

  async getCategoryById(id: number) {
    const category = await this.categoryRepository.findOne({
      where: { id },
      relations: ['children'],
    });
    if (!category) {
      throw new NotFoundException('分类不存在');
    }
    return category;
  }
}
