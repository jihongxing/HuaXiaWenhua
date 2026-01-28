import { Injectable, Logger } from '@nestjs/common';
import IP2Region from 'ip2region';

// 省份名称到数据库 Region ID 的映射
const PROVINCE_MAP: Record<string, number> = {
  '北京': 1, '天津': 2, '河北': 3, '山西': 4, '内蒙古': 5,
  '辽宁': 6, '吉林': 7, '黑龙江': 8, '上海': 9, '江苏': 10,
  '浙江': 11, '安徽': 12, '福建': 13, '江西': 14, '山东': 15,
  '河南': 16, '湖北': 17, '湖南': 18, '广东': 19, '广西': 20,
  '海南': 21, '重庆': 22, '四川': 23, '贵州': 24, '云南': 25,
  '西藏': 26, '陕西': 27, '甘肃': 28, '青海': 29, '宁夏': 30,
  '新疆': 31, '台湾': 32, '香港': 33, '澳门': 34,
};

@Injectable()
export class IpLocationService {
  private readonly logger = new Logger(IpLocationService.name);
  private searcher: IP2Region | null = null;

  constructor() {
    this.initSearcher();
  }

  private initSearcher() {
    try {
      this.searcher = new IP2Region();
      this.logger.log('IP2Region searcher initialized');
    } catch (error) {
      this.logger.warn('Failed to initialize IP2Region, location features will be disabled', error);
    }
  }

  /**
   * 根据 IP 地址获取省份信息
   * @param ip IP 地址
   * @returns 省份信息 { provinceName, provinceId } 或 null
   */
  getProvinceByIp(ip: string): { provinceName: string; provinceId: number } | null {
    if (!this.searcher) {
      return null;
    }

    // 过滤本地/内网 IP
    if (this.isPrivateIp(ip)) {
      this.logger.debug(`Private IP detected: ${ip}`);
      return null;
    }

    try {
      const result = this.searcher.search(ip);
      if (!result) {
        return null;
      }

      const { country, province } = result;

      // 只处理中国 IP
      if (country !== '中国' || !province) {
        return null;
      }

      // 清理省份名称（去掉"省"、"市"、"自治区"等后缀）
      const cleanProvince = this.cleanProvinceName(province);
      const provinceId = PROVINCE_MAP[cleanProvince];

      if (!provinceId) {
        this.logger.debug(`Unknown province: ${province} (cleaned: ${cleanProvince})`);
        return null;
      }

      return {
        provinceName: cleanProvince,
        provinceId,
      };
    } catch (error) {
      this.logger.error(`Failed to lookup IP: ${ip}`, error);
      return null;
    }
  }

  /**
   * 清理省份名称
   */
  private cleanProvinceName(name: string): string {
    return name
      .replace(/省$/, '')
      .replace(/市$/, '')
      .replace(/自治区$/, '')
      .replace(/壮族自治区$/, '')
      .replace(/回族自治区$/, '')
      .replace(/维吾尔自治区$/, '')
      .replace(/特别行政区$/, '');
  }

  /**
   * 判断是否为内网 IP
   */
  private isPrivateIp(ip: string): boolean {
    if (!ip || ip === '::1' || ip === '127.0.0.1' || ip === 'localhost') {
      return true;
    }

    // IPv4 内网地址段
    const privateRanges = [
      /^10\./,                    // 10.0.0.0 - 10.255.255.255
      /^172\.(1[6-9]|2[0-9]|3[0-1])\./, // 172.16.0.0 - 172.31.255.255
      /^192\.168\./,              // 192.168.0.0 - 192.168.255.255
    ];

    return privateRanges.some(range => range.test(ip));
  }
}
