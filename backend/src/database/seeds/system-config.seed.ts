import { DataSource } from 'typeorm';
import { SystemConfig } from '../entities/system-config.entity';

export const systemConfigsData = [
  { key: 'site_name', value: '华夏微观民俗文化传承平台', description: '网站名称' },
  { key: 'site_description', value: '记录中国各地微观民俗文化', description: '网站描述' },
  { key: 'points_entry_approved', value: '50', description: '条目审核通过积分' },
  { key: 'points_edit_approved', value: '10', description: '编辑审核通过积分' },
  { key: 'points_vote_received', value: '2', description: '获得有用票积分' },
  { key: 'points_daily_checkin', value: '2', description: '每日签到积分' },
];

export async function seedSystemConfigs(dataSource: DataSource) {
  const repository = dataSource.getRepository(SystemConfig);
  
  for (const data of systemConfigsData) {
    const existing = await repository.findOne({ where: { key: data.key } });
    if (!existing) {
      await repository.save(repository.create(data));
    }
  }
  
  console.log('System configs seeded successfully');
}
