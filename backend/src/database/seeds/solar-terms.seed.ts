import { DataSource } from 'typeorm';
import { SolarTerm } from '../entities/solar-term.entity';

export const solarTermsData = [
  { name: '立春', orderNum: 1, typicalDate: '2月3-5日', description: '春季开始' },
  { name: '雨水', orderNum: 2, typicalDate: '2月18-20日', description: '降雨开始增多' },
  { name: '惊蛰', orderNum: 3, typicalDate: '3月5-7日', description: '春雷始鸣，惊醒蛰虫' },
  { name: '春分', orderNum: 4, typicalDate: '3月20-22日', description: '昼夜平分' },
  { name: '清明', orderNum: 5, typicalDate: '4月4-6日', description: '天气清澈明朗' },
  { name: '谷雨', orderNum: 6, typicalDate: '4月19-21日', description: '雨生百谷' },
  { name: '立夏', orderNum: 7, typicalDate: '5月5-7日', description: '夏季开始' },
  { name: '小满', orderNum: 8, typicalDate: '5月20-22日', description: '麦类等夏熟作物籽粒开始饱满' },
  { name: '芒种', orderNum: 9, typicalDate: '6月5-7日', description: '有芒作物成熟' },
  { name: '夏至', orderNum: 10, typicalDate: '6月21-22日', description: '白昼最长' },
  { name: '小暑', orderNum: 11, typicalDate: '7月6-8日', description: '天气开始炎热' },
  { name: '大暑', orderNum: 12, typicalDate: '7月22-24日', description: '一年中最热' },
  { name: '立秋', orderNum: 13, typicalDate: '8月7-9日', description: '秋季开始' },
  { name: '处暑', orderNum: 14, typicalDate: '8月22-24日', description: '暑气结束' },
  { name: '白露', orderNum: 15, typicalDate: '9月7-9日', description: '天气转凉，露水凝白' },
  { name: '秋分', orderNum: 16, typicalDate: '9月22-24日', description: '昼夜平分' },
  { name: '寒露', orderNum: 17, typicalDate: '10月8-9日', description: '露水寒冷' },
  { name: '霜降', orderNum: 18, typicalDate: '10月23-24日', description: '开始降霜' },
  { name: '立冬', orderNum: 19, typicalDate: '11月7-8日', description: '冬季开始' },
  { name: '小雪', orderNum: 20, typicalDate: '11月22-23日', description: '开始降雪' },
  { name: '大雪', orderNum: 21, typicalDate: '12月6-8日', description: '降雪增多' },
  { name: '冬至', orderNum: 22, typicalDate: '12月21-23日', description: '白昼最短' },
  { name: '小寒', orderNum: 23, typicalDate: '1月5-7日', description: '天气寒冷' },
  { name: '大寒', orderNum: 24, typicalDate: '1月20-21日', description: '一年中最冷' },
];

export async function seedSolarTerms(dataSource: DataSource) {
  const repository = dataSource.getRepository(SolarTerm);
  
  for (const data of solarTermsData) {
    const existing = await repository.findOne({ where: { name: data.name } });
    if (!existing) {
      await repository.save(repository.create(data));
    }
  }
  
  console.log('Solar terms seeded successfully');
}
