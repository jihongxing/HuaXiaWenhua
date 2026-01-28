import { DataSource } from 'typeorm';
import { Category } from '../entities/category.entity';

export const categoriesData = [
  {
    name: '祭祀仪式',
    level: 1,
    orderNum: 1,
    description: '各类祭祀活动',
    children: [
      { name: '祖先祭祀', level: 2, orderNum: 1 },
      { name: '土地神祭祀', level: 2, orderNum: 2 },
      { name: '天神祭祀', level: 2, orderNum: 3 },
      { name: '行业神祭祀', level: 2, orderNum: 4 },
    ],
  },
  {
    name: '岁时节庆',
    level: 1,
    orderNum: 2,
    description: '传统节日和节气活动',
    children: [
      { name: '春节习俗', level: 2, orderNum: 1 },
      { name: '元宵习俗', level: 2, orderNum: 2 },
      { name: '清明习俗', level: 2, orderNum: 3 },
      { name: '端午习俗', level: 2, orderNum: 4 },
      { name: '中秋习俗', level: 2, orderNum: 5 },
      { name: '重阳习俗', level: 2, orderNum: 6 },
      { name: '冬至习俗', level: 2, orderNum: 7 },
    ],
  },
  {
    name: '人生礼仪',
    level: 1,
    orderNum: 3,
    description: '人生重要阶段的礼仪',
    children: [
      { name: '诞生礼', level: 2, orderNum: 1 },
      { name: '成年礼', level: 2, orderNum: 2 },
      { name: '婚嫁礼', level: 2, orderNum: 3 },
      { name: '寿诞礼', level: 2, orderNum: 4 },
      { name: '丧葬礼', level: 2, orderNum: 5 },
    ],
  },
  {
    name: '生产习俗',
    level: 1,
    orderNum: 4,
    description: '农业、渔业、手工业等生产活动相关习俗',
    children: [
      { name: '农事习俗', level: 2, orderNum: 1 },
      { name: '渔业习俗', level: 2, orderNum: 2 },
      { name: '牧业习俗', level: 2, orderNum: 3 },
      { name: '手工业习俗', level: 2, orderNum: 4 },
      { name: '商贸习俗', level: 2, orderNum: 5 },
    ],
  },
  {
    name: '饮食习俗',
    level: 1,
    orderNum: 5,
    description: '饮食文化和习俗',
    children: [
      { name: '节令食品', level: 2, orderNum: 1 },
      { name: '地方特色饮食', level: 2, orderNum: 2 },
      { name: '饮食禁忌', level: 2, orderNum: 3 },
      { name: '宴席礼仪', level: 2, orderNum: 4 },
    ],
  },
  {
    name: '民间艺术',
    level: 1,
    orderNum: 6,
    description: '民间艺术表演和技艺',
    children: [
      { name: '民间音乐', level: 2, orderNum: 1 },
      { name: '民间舞蹈', level: 2, orderNum: 2 },
      { name: '民间戏曲', level: 2, orderNum: 3 },
      { name: '民间工艺', level: 2, orderNum: 4 },
      { name: '民间游艺', level: 2, orderNum: 5 },
    ],
  },
  {
    name: '民间信仰',
    level: 1,
    orderNum: 7,
    description: '民间信仰和禁忌',
    children: [
      { name: '神灵崇拜', level: 2, orderNum: 1 },
      { name: '图腾崇拜', level: 2, orderNum: 2 },
      { name: '风水习俗', level: 2, orderNum: 3 },
      { name: '占卜习俗', level: 2, orderNum: 4 },
      { name: '禁忌习俗', level: 2, orderNum: 5 },
    ],
  },
];

export async function seedCategories(dataSource: DataSource) {
  const repository = dataSource.getRepository(Category);
  
  for (const data of categoriesData) {
    let parent = await repository.findOne({ where: { name: data.name, level: 1 } });
    
    if (!parent) {
      parent = await repository.save(
        repository.create({
          name: data.name,
          level: data.level,
          orderNum: data.orderNum,
          description: data.description,
        }),
      );
    }
    
    if (data.children) {
      for (const child of data.children) {
        const existing = await repository.findOne({
          where: { name: child.name, parentId: parent.id },
        });
        
        if (!existing) {
          await repository.save(
            repository.create({
              ...child,
              parentId: parent.id,
            }),
          );
        }
      }
    }
  }
  
  console.log('Categories seeded successfully');
}
