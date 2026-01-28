import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from './user.entity';
import { Region } from './region.entity';
import { SolarTerm } from './solar-term.entity';
import { Category } from './category.entity';

export enum ReviewStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  REVISION = 'revision',
}

export enum HeritageStatus {
  ACTIVE = 'active',
  ENDANGERED = 'endangered',
  EXTINCT = 'extinct',
  REVIVING = 'reviving',
}

export enum ProtectionLevel {
  NATIONAL = 'national',
  PROVINCIAL = 'provincial',
  CITY = 'city',
  COUNTY = 'county',
  NONE = 'none',
}

// 时间类型枚举
export enum TimeType {
  SOLAR_TERM = 'solar_term',     // 节气相关（清明、冬至等）
  LUNAR_DATE = 'lunar_date',     // 农历日期（二月二、七月七等）
  GREGORIAN_DATE = 'gregorian',  // 公历日期（元旦等）
  SEASONAL = 'seasonal',         // 季节性/周期性（庙会、赶集等）
  ANYTIME = 'anytime',           // 不定期（婚丧嫁娶等生命礼仪）
}

@Entity('entries')
@Index(['solarTermId'])
@Index(['provinceId'])
@Index(['categoryId'])
@Index(['reviewStatus'])
@Index(['heatScore'])
@Index(['publishedAt'])
export class Entry {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: number;

  @Column({ type: 'varchar', length: 200 })
  title: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  aliases: string;

  @Column({ type: 'varchar', length: 200, nullable: true })
  summary: string;

  // Time dimension
  @Column({ type: 'varchar', length: 20, nullable: true, name: 'time_type' })
  timeType: TimeType;

  @Column({ type: 'int', nullable: true, name: 'solar_term_id' })
  solarTermId: number;

  @ManyToOne(() => SolarTerm)
  @JoinColumn({ name: 'solar_term_id' })
  solarTerm: SolarTerm;

  @Column({ type: 'varchar', length: 50, nullable: true, name: 'lunar_date' })
  lunarDate: string;

  @Column({ type: 'varchar', length: 50, nullable: true, name: 'gregorian_date' })
  gregorianDate: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  duration: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  frequency: string;

  // Space dimension
  @Column({ type: 'bigint', nullable: true, name: 'province_id' })
  provinceId: number;

  @Column({ type: 'bigint', nullable: true, name: 'city_id' })
  cityId: number;

  @Column({ type: 'bigint', nullable: true, name: 'county_id' })
  countyId: number;

  @Column({ type: 'bigint', nullable: true, name: 'town_id' })
  townId: number;

  @ManyToOne(() => Region)
  @JoinColumn({ name: 'province_id' })
  province: Region;

  @ManyToOne(() => Region)
  @JoinColumn({ name: 'city_id' })
  city: Region;

  @ManyToOne(() => Region)
  @JoinColumn({ name: 'county_id' })
  county: Region;

  @ManyToOne(() => Region)
  @JoinColumn({ name: 'town_id' })
  town: Region;

  @Column({ type: 'varchar', length: 200, nullable: true, name: 'specific_location' })
  specificLocation: string;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  latitude: number;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  longitude: number;

  @Column({ type: 'varchar', length: 500, nullable: true, name: 'region_path' })
  regionPath: string;

  // Category
  @Column({ type: 'int', nullable: true, name: 'category_id' })
  categoryId: number;

  @Column({ type: 'int', nullable: true, name: 'sub_category_id' })
  subCategoryId: number;

  @ManyToOne(() => Category)
  @JoinColumn({ name: 'category_id' })
  category: Category;

  @ManyToOne(() => Category)
  @JoinColumn({ name: 'sub_category_id' })
  subCategory: Category;

  // Content
  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'text', nullable: true })
  process: string; // JSON

  @Column({ type: 'text', nullable: true, name: 'cultural_meaning' })
  culturalMeaning: string;

  @Column({ type: 'text', nullable: true, name: 'historical_origin' })
  historicalOrigin: string;

  @Column({ type: 'text', nullable: true, name: 'related_legends' })
  relatedLegends: string;

  @Column({ type: 'text', nullable: true })
  taboos: string;

  @Column({ type: 'text', nullable: true })
  sources: string; // JSON

  // Heritage status
  @Column({ type: 'varchar', length: 20, default: HeritageStatus.ACTIVE, name: 'heritage_status' })
  heritageStatus: HeritageStatus;

  @Column({ type: 'smallint', nullable: true, name: 'last_held_year' })
  lastHeldYear: number;

  @Column({ type: 'varchar', length: 100, nullable: true, name: 'participant_scale' })
  participantScale: string;

  @Column({ type: 'varchar', length: 20, nullable: true, name: 'protection_level' })
  protectionLevel: ProtectionLevel;

  // Cover
  @Column({ type: 'varchar', length: 500, nullable: true, name: 'cover_image_url' })
  coverImageUrl: string;

  // Author and review
  @Column({ type: 'bigint', name: 'author_id' })
  authorId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'author_id' })
  author: User;

  @Column({ type: 'bigint', nullable: true, name: 'reviewer_id' })
  reviewerId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'reviewer_id' })
  reviewer: User;

  @Column({ type: 'varchar', length: 20, default: ReviewStatus.PENDING, name: 'review_status' })
  reviewStatus: ReviewStatus;

  @Column({ type: 'text', nullable: true, name: 'review_comment' })
  reviewComment: string;

  @Column({ type: 'timestamp', nullable: true, name: 'reviewed_at' })
  reviewedAt: Date;

  // Statistics
  @Column({ type: 'int', default: 0, name: 'view_count' })
  viewCount: number;

  @Column({ type: 'int', default: 0, name: 'upvote_count' })
  upvoteCount: number;

  @Column({ type: 'int', default: 0, name: 'downvote_count' })
  downvoteCount: number;

  @Column({ type: 'int', default: 0, name: 'favorite_count' })
  favoriteCount: number;

  @Column({ type: 'int', default: 0, name: 'share_count' })
  shareCount: number;

  @Column({ type: 'int', default: 0, name: 'comment_count' })
  commentCount: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0, name: 'approval_rate' })
  approvalRate: number;

  @Column({ type: 'int', default: 0, name: 'heat_score' })
  heatScore: number;

  // 用户参与度统计（用于算法计算）
  @Column({ type: 'int', default: 0, name: 'participated_count' })
  participatedCount: number;  // "我参与过"的用户数

  @Column({ type: 'int', default: 0, name: 'witnessed_count' })
  witnessedCount: number;     // "我见过"的用户数

  @Column({ type: 'int', default: 0, name: 'heard_count' })
  heardCount: number;         // "我听说过"的用户数

  @Column({ type: 'int', default: 0, name: 'contributor_province_count' })
  contributorProvinceCount: number;  // 贡献者来自多少个省份

  @Column({ type: 'smallint', nullable: true, name: 'latest_participation_year' })
  latestParticipationYear: number;   // 最近有用户参与的年份

  @Column({ type: 'int', default: 0, name: 'recent_edit_count' })
  recentEditCount: number;    // 近1年编辑次数

  @Column({ type: 'int', default: 0, name: 'recent_media_count' })
  recentMediaCount: number;   // 近1年上传的媒体数

  // 算法计算的传承状态（与手动设置的 heritageStatus 区分）
  @Column({ type: 'varchar', length: 20, nullable: true, name: 'computed_heritage_status' })
  computedHeritageStatus: HeritageStatus;

  // 算法计算的参与规模
  @Column({ type: 'varchar', length: 20, nullable: true, name: 'computed_scale' })
  computedScale: string;  // tiny/small/medium/large/massive

  // 算法计算的持续时间描述
  @Column({ type: 'varchar', length: 100, nullable: true, name: 'computed_duration' })
  computedDuration: string;

  // 算法置信度（0-100）
  @Column({ type: 'smallint', default: 0, name: 'algorithm_confidence' })
  algorithmConfidence: number;

  // 上次算法计算时间
  @Column({ type: 'timestamp', nullable: true, name: 'last_computed_at' })
  lastComputedAt: Date;

  // Version
  @Column({ type: 'int', default: 1 })
  version: number;

  // Timestamps
  @Column({ type: 'timestamp', nullable: true, name: 'published_at' })
  publishedAt: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt: Date;
}
