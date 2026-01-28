import { Injectable } from '@nestjs/common';
import { Solar, Lunar, SolarTerm } from 'lunar-javascript';

@Injectable()
export class LunarService {
  // 农历月份名称映射
  private readonly lunarMonthMap: Record<string, number> = {
    '正月': 1, '一月': 1,
    '二月': 2,
    '三月': 3,
    '四月': 4,
    '五月': 5,
    '六月': 6,
    '七月': 7,
    '八月': 8,
    '九月': 9,
    '十月': 10,
    '冬月': 11, '十一月': 11,
    '腊月': 12, '十二月': 12,
  };

  // 农历日期名称映射
  private readonly lunarDayMap: Record<string, number> = {
    '初一': 1, '初二': 2, '初三': 3, '初四': 4, '初五': 5,
    '初六': 6, '初七': 7, '初八': 8, '初九': 9, '初十': 10,
    '十一': 11, '十二': 12, '十三': 13, '十四': 14, '十五': 15,
    '十六': 16, '十七': 17, '十八': 18, '十九': 19, '二十': 20,
    '廿一': 21, '廿二': 22, '廿三': 23, '廿四': 24, '廿五': 25,
    '廿六': 26, '廿七': 27, '廿八': 28, '廿九': 29, '三十': 30,
  };

  // 节气名称列表
  private readonly solarTermNames = [
    '立春', '雨水', '惊蛰', '春分', '清明', '谷雨',
    '立夏', '小满', '芒种', '夏至', '小暑', '大暑',
    '立秋', '处暑', '白露', '秋分', '寒露', '霜降',
    '立冬', '小雪', '大雪', '冬至', '小寒', '大寒',
  ];

  /**
   * 农历转公历
   * @param lunarMonth 农历月份 (1-12)
   * @param lunarDay 农历日期 (1-30)
   * @param year 公历年份
   * @returns 公历日期
   */
  lunarToGregorian(lunarMonth: number, lunarDay: number, year: number): Date {
    try {
      const lunar = Lunar.fromYmd(year, lunarMonth, lunarDay);
      const solar = lunar.getSolar();
      return new Date(solar.getYear(), solar.getMonth() - 1, solar.getDay());
    } catch (error) {
      // 如果转换失败，返回当年的近似日期
      console.error('Lunar to Gregorian conversion failed:', error);
      return new Date(year, lunarMonth - 1, lunarDay);
    }
  }

  /**
   * 获取某年某节气的公历日期
   * @param termName 节气名称
   * @param year 公历年份
   * @returns 公历日期
   */
  getSolarTermDate(termName: string, year: number): Date | null {
    try {
      // 获取该年所有节气
      const terms = SolarTerm.getJieQi(year);
      
      for (const term of terms) {
        if (term.getName() === termName) {
          const solar = term.getSolar();
          return new Date(solar.getYear(), solar.getMonth() - 1, solar.getDay());
        }
      }
      
      // 如果没找到，尝试下一年（处理跨年节气）
      const nextYearTerms = SolarTerm.getJieQi(year + 1);
      for (const term of nextYearTerms) {
        if (term.getName() === termName) {
          const solar = term.getSolar();
          return new Date(solar.getYear(), solar.getMonth() - 1, solar.getDay());
        }
      }
      
      return null;
    } catch (error) {
      console.error('Get solar term date failed:', error);
      return null;
    }
  }

  /**
   * 解析农历日期字符串
   * @param lunarDateStr 农历日期字符串，如 "正月十五"、"腊月初八"
   * @returns 月份和日期
   */
  parseLunarDateString(lunarDateStr: string): { month: number; day: number } | null {
    if (!lunarDateStr) return null;

    // 尝试匹配 "X月X日" 或 "X月XX" 格式
    for (const [monthName, monthNum] of Object.entries(this.lunarMonthMap)) {
      if (lunarDateStr.includes(monthName)) {
        // 找到月份后，查找日期
        const remaining = lunarDateStr.replace(monthName, '');
        
        for (const [dayName, dayNum] of Object.entries(this.lunarDayMap)) {
          if (remaining.includes(dayName)) {
            return { month: monthNum, day: dayNum };
          }
        }
        
        // 如果没有找到日期名称，尝试解析数字
        const dayMatch = remaining.match(/(\d+)/);
        if (dayMatch) {
          return { month: monthNum, day: parseInt(dayMatch[1], 10) };
        }
      }
    }

    return null;
  }

  /**
   * 判断是否为节气名称
   */
  isSolarTermName(name: string): boolean {
    return this.solarTermNames.includes(name);
  }

  /**
   * 获取当前节气
   */
  getCurrentSolarTerm(): { name: string; date: Date } | null {
    const now = new Date();
    const year = now.getFullYear();
    
    try {
      const solar = Solar.fromDate(now);
      const lunar = solar.getLunar();
      const termName = lunar.getJieQi();
      
      if (termName) {
        const termDate = this.getSolarTermDate(termName, year);
        if (termDate) {
          return { name: termName, date: termDate };
        }
      }
    } catch (error) {
      console.error('Get current solar term failed:', error);
    }
    
    return null;
  }

  /**
   * 计算民俗活动的公历日期
   * @param lunarDate 农历日期字符串
   * @param solarTermName 节气名称
   * @param year 目标年份
   */
  calculateEventDate(
    lunarDate: string | null,
    solarTermName: string | null,
    year: number,
  ): Date | null {
    // 优先使用农历日期
    if (lunarDate) {
      const parsed = this.parseLunarDateString(lunarDate);
      if (parsed) {
        return this.lunarToGregorian(parsed.month, parsed.day, year);
      }
    }

    // 其次使用节气
    if (solarTermName) {
      return this.getSolarTermDate(solarTermName, year);
    }

    return null;
  }
}
