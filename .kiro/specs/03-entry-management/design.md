# Sprint 2: 条目管理 - 设计文档

## 后端模块设计

### Entry 模块

```
src/modules/entry/
├── entry.module.ts
├── entry.controller.ts
├── entry.service.ts
├── revision.service.ts
├── dto/
│   ├── create-entry.dto.ts
│   ├── update-entry.dto.ts
│   └── query-entry.dto.ts
└── entities/
    ├── entry.entity.ts
    └── entry-revision.entity.ts
```

### Media 模块

```
src/modules/media/
├── media.module.ts
├── media.controller.ts
├── media.service.ts
├── dto/
│   ├── upload-token.dto.ts
│   └── confirm-upload.dto.ts
└── entities/
    └── media.entity.ts
```

### 基础数据模块

```
src/modules/base-data/
├── base-data.module.ts
├── base-data.controller.ts
├── solar-term.service.ts
├── region.service.ts
├── category.service.ts
└── entities/
    ├── solar-term.entity.ts
    ├── region.entity.ts
    └── category.entity.ts
```

## 数据模型

### Entry Entity

```typescript
@Entity('entries')
export class Entry {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: number;

  // 基础信息
  @Column({ length: 200 })
  title: string;

  @Column({ length: 500, nullable: true })
  aliases: string;

  @Column({ length: 200, nullable: true })
  summary: string;

  // 时间维度
  @Column({ name: 'solar_term_id', nullable: true })
  solarTermId: number;

  @ManyToOne(() => SolarTerm)
  @JoinColumn({ name: 'solar_term_id' })
  solarTerm: SolarTerm;

  @Column({ name: 'lunar_date', length: 50, nullable: true })
  lunarDate: string;

  @Column({ length: 100, nullable: true })
  duration: string;

  @Column({ length: 50, nullable: true })
  frequency: string;

  // 空间维度
  @Column({ name: 'province_id', type: 'bigint', nullable: true })
  provinceId: number;

  @Column({ name: 'city_id', type: 'bigint', nullable: true })
  cityId: number;

  @Column({ name: 'county_id', type: 'bigint', nullable: true })
  countyId: number;

  @Column({ name: 'town_id', type: 'bigint', nullable: true })
  townId: number;

  @Column({ name: 'specific_location', length: 200, nullable: true })
  specificLocation: string;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  latitude: number;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  longitude: number;

  @Column({ name: 'region_path', length: 500, nullable: true })
  regionPath: string;

  // 分类
  @Column({ name: 'category_id' })
  categoryId: number;

  @ManyToOne(() => Category)
  @JoinColumn({ name: 'category_id' })
  category: Category;

  @Column({ name: 'sub_category_id', nullable: true })
  subCategoryId: number;

  // 内容
  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'text', nullable: true })
  process: string; // JSON 格式存储步骤

  @Column({ name: 'cultural_meaning', type: 'text', nullable: true })
  culturalMeaning: string;

  @Column({ name: 'historical_origin', type: 'text', nullable: true })
  historicalOrigin: string;

  @Column({ name: 'related_legends', type: 'text', nullable: true })
  relatedLegends: string;

  @Column({ type: 'text', nullable: true })
  taboos: string;

  // 来源
  @Column({ type: 'text', nullable: true })
  sources: string; // JSON 格式

  // 现状
  @Column({ name: 'heritage_status', length: 20, default: 'active' })
  heritageStatus: string;

  @Column({ name: 'last_held_year', type: 'smallint', nullable: true })
  lastHeldYear: number;

  @Column({ name: 'participant_scale', length: 100, nullable: true })
  participantScale: string;

  @Column({ name: 'protection_level', length: 20, nullable: true })
  protectionLevel: string;

  // 封面
  @Column({ name: 'cover_image_url', length: 500, nullable: true })
  coverImageUrl: string;

  // 作者与审核
  @Column({ name: 'author_id', type: 'bigint' })
  authorId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'author_id' })
  author: User;

  @Column({ name: 'reviewer_id', type: 'bigint', nullable: true })
  reviewerId: number;

  @Column({ name: 'review_status', length: 20, default: 'pending' })
  reviewStatus: string;

  @Column({ name: 'review_comment', type: 'text', nullable: true })
  reviewComment: string;

  @Column({ name: 'reviewed_at', nullable: true })
  reviewedAt: Date;

  // 统计
  @Column({ name: 'view_count', type: 'int', default: 0 })
  viewCount: number;

  @Column({ name: 'upvote_count', type: 'int', default: 0 })
  upvoteCount: number;

  @Column({ name: 'downvote_count', type: 'int', default: 0 })
  downvoteCount: number;

  @Column({ name: 'favorite_count', type: 'int', default: 0 })
  favoriteCount: number;

  @Column({ name: 'comment_count', type: 'int', default: 0 })
  commentCount: number;

  @Column({ name: 'approval_rate', type: 'decimal', precision: 5, scale: 2, default: 0 })
  approvalRate: number;

  @Column({ name: 'heat_score', type: 'int', default: 0 })
  heatScore: number;

  // 版本
  @Column({ type: 'int', default: 1 })
  version: number;

  // 时间
  @Column({ name: 'published_at', nullable: true })
  publishedAt: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt: Date;

  // 关联
  @OneToMany(() => Media, media => media.entry)
  media: Media[];

  @OneToMany(() => EntryRevision, revision => revision.entry)
  revisions: EntryRevision[];
}
```

### EntryRevision Entity

```typescript
@Entity('entry_revisions')
export class EntryRevision {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: number;

  @Column({ name: 'entry_id', type: 'bigint' })
  entryId: number;

  @ManyToOne(() => Entry)
  @JoinColumn({ name: 'entry_id' })
  entry: Entry;

  @Column({ type: 'int' })
  version: number;

  @Column({ name: 'content_snapshot', type: 'jsonb' })
  contentSnapshot: object;

  @Column({ name: 'editor_id', type: 'bigint' })
  editorId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'editor_id' })
  editor: User;

  @Column({ name: 'edit_summary', length: 500, nullable: true })
  editSummary: string;

  @Column({ name: 'review_status', length: 20, default: 'pending' })
  reviewStatus: string;

  @Column({ name: 'reviewer_id', type: 'bigint', nullable: true })
  reviewerId: number;

  @Column({ name: 'review_comment', type: 'text', nullable: true })
  reviewComment: string;

  @Column({ name: 'reviewed_at', nullable: true })
  reviewedAt: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
```

## API 设计

### 创建条目

```typescript
// POST /api/v1/entries
// Request
{
  "title": "临安立春祭祖",
  "aliases": ["立春祭", "春祭"],
  "summary": "临安地区立春时节的祭祖仪式",
  "solarTermId": 1,
  "lunarDate": "正月初一",
  "provinceId": 1,
  "cityId": 2,
  "countyId": 3,
  "townId": 4,
  "categoryId": 1,
  "description": "详细描述...",
  "process": [
    { "step": 1, "title": "准备阶段", "content": "..." }
  ],
  "culturalMeaning": "文化意义...",
  "sources": [
    { "type": "book", "content": "《临安县志》" }
  ],
  "heritageStatus": "active",
  "coverImageId": 1,
  "mediaIds": [1, 2, 3]
}

// Response 201
{
  "code": 0,
  "message": "创建成功，等待审核",
  "data": {
    "id": 123,
    "reviewStatus": "pending"
  }
}
```

### 条目列表

```typescript
// GET /api/v1/entries?solarTermId=1&provinceId=1&sortBy=heat&page=1&pageSize=20
// Response
{
  "code": 0,
  "data": {
    "list": [
      {
        "id": 1,
        "title": "临安立春祭祖",
        "summary": "...",
        "coverImage": "https://...",
        "solarTerm": { "id": 1, "name": "立春" },
        "region": { "path": "浙江省/杭州市/临安区" },
        "category": { "id": 1, "name": "祭祀仪式" },
        "approvalRate": 96.7,
        "heatScore": 856,
        "author": { "id": 1, "nickname": "..." }
      }
    ],
    "pagination": {
      "page": 1,
      "pageSize": 20,
      "total": 100
    }
  }
}
```

## 前端组件设计

### 页面组件

```
src/pages/entry/
├── EntryList.tsx          # 条目列表页
├── EntryDetail.tsx        # 条目详情页
├── EntryCreate.tsx        # 创建条目页
└── EntryEdit.tsx          # 编辑条目页
```

### 业务组件

```
src/components/entry/
├── EntryCard.tsx          # 条目卡片
├── EntryForm/             # 条目表单
│   ├── index.tsx
│   ├── BasicInfoStep.tsx  # 基础信息步骤
│   ├── ContentStep.tsx    # 内容步骤
│   ├── MediaStep.tsx      # 多媒体步骤
│   ├── SourceStep.tsx     # 来源步骤
│   └── PreviewStep.tsx    # 预览步骤
├── EntryDetail/           # 详情组件
│   ├── index.tsx
│   ├── InfoSection.tsx
│   ├── ContentTabs.tsx
│   ├── MediaGallery.tsx
│   └── RevisionHistory.tsx
├── FilterPanel.tsx        # 筛选面板
├── RegionSelector.tsx     # 地域选择器
├── SolarTermSelector.tsx  # 节气选择器
├── CategorySelector.tsx   # 分类选择器
└── MediaUploader.tsx      # 多媒体上传器
```

### 条目表单状态

```typescript
interface EntryFormState {
  // 步骤控制
  currentStep: number;
  
  // 基础信息
  title: string;
  aliases: string[];
  summary: string;
  solarTermId: number | null;
  lunarDate: string;
  provinceId: number | null;
  cityId: number | null;
  countyId: number | null;
  townId: number | null;
  categoryId: number | null;
  subCategoryId: number | null;
  
  // 内容
  description: string;
  process: ProcessStep[];
  culturalMeaning: string;
  historicalOrigin: string;
  
  // 多媒体
  coverImageId: number | null;
  mediaIds: number[];
  
  // 来源
  sources: Source[];
  heritageStatus: string;
  
  // 草稿
  isDraft: boolean;
  lastSavedAt: Date | null;
}
```

### 地域选择器

```typescript
// components/entry/RegionSelector.tsx
interface RegionSelectorProps {
  value: {
    provinceId?: number;
    cityId?: number;
    countyId?: number;
    townId?: number;
  };
  onChange: (value: RegionValue) => void;
  maxLevel?: 3 | 4; // 最大选择层级
}

export const RegionSelector: React.FC<RegionSelectorProps> = ({
  value,
  onChange,
  maxLevel = 3
}) => {
  const [provinces, setProvinces] = useState<Region[]>([]);
  const [cities, setCities] = useState<Region[]>([]);
  const [counties, setCounties] = useState<Region[]>([]);
  const [towns, setTowns] = useState<Region[]>([]);

  // 加载省份
  useEffect(() => {
    regionApi.getRegions({ level: 1 }).then(setProvinces);
  }, []);

  // 省份变化时加载城市
  useEffect(() => {
    if (value.provinceId) {
      regionApi.getRegions({ parentId: value.provinceId }).then(setCities);
    }
  }, [value.provinceId]);

  // ... 类似处理县和乡镇

  return (
    <Space>
      <Select
        placeholder="选择省份"
        value={value.provinceId}
        onChange={(id) => onChange({ provinceId: id })}
        options={provinces.map(p => ({ value: p.id, label: p.name }))}
      />
      <Select
        placeholder="选择城市"
        value={value.cityId}
        onChange={(id) => onChange({ ...value, cityId: id })}
        options={cities.map(c => ({ value: c.id, label: c.name }))}
        disabled={!value.provinceId}
      />
      {/* ... 县、乡镇选择器 */}
    </Space>
  );
};
```

## 多媒体上传流程

```
1. 前端请求上传凭证
   POST /api/v1/media/upload-token
   { entryId, filename, type, size }
   
2. 后端返回预签名 URL 和 mediaId
   { uploadUrl, mediaId, expiresIn }
   
3. 前端直接上传到 MinIO
   PUT {uploadUrl}
   
4. 上传完成后确认
   POST /api/v1/media/{mediaId}/confirm
   { title, description }
   
5. 后端生成缩略图，返回访问 URL
   { id, url, thumbnailUrl }
```

## 参考文档

- #[[file:docs/API接口文档.md]]
- #[[file:docs/数据库设计.md]]
- #[[file:docs/UI设计规范.md]]
