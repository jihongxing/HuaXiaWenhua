import { DataSource } from 'typeorm';
import { Region } from '../entities/region.entity';
import * as fs from 'fs';
import * as path from 'path';

// 数据文件路径
const DATA_FILE_PATH = path.join(__dirname, '../data/regions-pca.json');

// 数据结构接口
interface RegionData {
  code: string;
  name: string;
  children?: RegionData[];
}

// 递归插入地区数据
async function insertRegion(
  repository: any,
  data: RegionData,
  level: number,
  parentId: number | null = null,
  fullPath: string = ''
): Promise<number> {
  const currentPath = fullPath ? `${fullPath}/${data.name}` : data.name;
  
  // 检查是否已存在
  let region = await repository.findOne({ 
    where: { code: data.code } 
  });
  
  if (!region) {
    region = await repository.save(
      repository.create({
        name: data.name,
        code: data.code,
        level: level,
        parentId: parentId,
        fullPath: currentPath,
      })
    );
  }
  
  // 递归处理子级
  if (data.children && data.children.length > 0) {
    for (const child of data.children) {
      await insertRegion(repository, child, level + 1, region.id, currentPath);
    }
  }
  
  return region.id;
}

export async function seedRegions(dataSource: DataSource) {
  const repository = dataSource.getRepository(Region);
  
  // 检查数据文件是否存在
  if (!fs.existsSync(DATA_FILE_PATH)) {
    console.log('行政区划数据文件不存在，请先运行: node src/database/download-regions.js');
    console.log('使用备用数据...');
    await seedFallbackRegions(dataSource);
    return;
  }
  
  try {
    // 读取JSON数据
    const rawData = fs.readFileSync(DATA_FILE_PATH, 'utf8');
    const regionsData: RegionData[] = JSON.parse(rawData);
    
    console.log(`开始导入行政区划数据: ${regionsData.length} 个省级行政区...`);
    
    let provinceCount = 0;
    let cityCount = 0;
    let areaCount = 0;
    
    for (const province of regionsData) {
      await insertRegion(repository, province, 1);
      provinceCount++;
      
      if (province.children) {
        cityCount += province.children.length;
        province.children.forEach(city => {
          if (city.children) {
            areaCount += city.children.length;
          }
        });
      }
      
      // 每处理5个省份输出一次进度
      if (provinceCount % 5 === 0) {
        console.log(`已处理 ${provinceCount}/${regionsData.length} 个省份...`);
      }
    }
    
    console.log(`行政区划数据导入完成!`);
    console.log(`共导入: ${provinceCount} 个省份, ${cityCount} 个城市, ${areaCount} 个区县`);
    
  } catch (error) {
    console.error('导入行政区划数据失败:', error);
    console.log('使用备用数据...');
    await seedFallbackRegions(dataSource);
  }
}

// 备用数据（简化版，用于数据文件不存在时）
async function seedFallbackRegions(dataSource: DataSource) {
  const repository = dataSource.getRepository(Region);
  
  interface FallbackCity {
    name: string;
    code: string;
    level: number;
  }
  
  interface FallbackProvince {
    name: string;
    code: string;
    level: number;
    children: FallbackCity[];
  }
  
  const fallbackData: FallbackProvince[] = [
    {
      name: '北京市', code: '110000', level: 1,
      children: [
        { name: '东城区', code: '110101', level: 2 },
        { name: '西城区', code: '110102', level: 2 },
        { name: '朝阳区', code: '110105', level: 2 },
        { name: '海淀区', code: '110108', level: 2 },
      ]
    },
    {
      name: '上海市', code: '310000', level: 1,
      children: [
        { name: '黄浦区', code: '310101', level: 2 },
        { name: '浦东新区', code: '310115', level: 2 },
        { name: '徐汇区', code: '310104', level: 2 },
      ]
    },
    {
      name: '广东省', code: '440000', level: 1,
      children: [
        { name: '广州市', code: '440100', level: 2 },
        { name: '深圳市', code: '440300', level: 2 },
        { name: '佛山市', code: '440600', level: 2 },
      ]
    },
    {
      name: '浙江省', code: '330000', level: 1,
      children: [
        { name: '杭州市', code: '330100', level: 2 },
        { name: '宁波市', code: '330200', level: 2 },
        { name: '温州市', code: '330300', level: 2 },
      ]
    },
    {
      name: '江苏省', code: '320000', level: 1,
      children: [
        { name: '南京市', code: '320100', level: 2 },
        { name: '苏州市', code: '320500', level: 2 },
        { name: '无锡市', code: '320200', level: 2 },
      ]
    },
  ];
  
  for (const province of fallbackData) {
    let region = await repository.findOne({ where: { code: province.code } });
    if (!region) {
      const newRegion = repository.create({
        name: province.name,
        code: province.code,
        level: province.level,
        fullPath: province.name,
      });
      region = await repository.save(newRegion);
    }
    
    for (const city of province.children) {
      const existingCity = await repository.findOne({ where: { code: city.code } });
      if (!existingCity) {
        const newCity = repository.create({
          name: city.name,
          code: city.code,
          level: city.level,
          parentId: region.id,
          fullPath: `${province.name}/${city.name}`,
        });
        await repository.save(newCity);
      }
    }
  }
  
  console.log('备用行政区划数据导入完成（简化版）');
}
