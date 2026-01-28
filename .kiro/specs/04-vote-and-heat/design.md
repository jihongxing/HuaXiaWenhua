# Sprint 3: 投票与热度 - 设计文档

## 后端模块设计

### Vote 模块

```
src/modules/vote/
├── vote.module.ts
├── vote.controller.ts
├── vote.service.ts
├── dto/
│   └── vote.dto.ts
└── entities/
    └── vote.entity.ts
```

### Favorite 模块

```
src/modules/favorite/
├── favorite.module.ts
├── favorite.controller.ts
├── favorite.service.ts
└── entities/
    └── favorite.entity.ts
```

### Heat 模块

```
src/modules/heat/
├── heat.module.ts
├── heat.service.ts
├── heat.scheduler.ts      # 定时任务
└── entities/
    └── entry-heat-log.entity.ts
```

## 数据模型

### Vote Entity

```typescript
@Entity('votes')
@Unique(['entryId', 'userId'])
export class Vote {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: number;

  @Column({ name: 'entry_id', type: 'bigint' })
  entryId: number;

  @ManyToOne(() => Entry)
  @JoinColumn({ name: 'entry_id' })
  entry: Entry;

  @Column({ name: 'user_id', type: 'bigint' })
  userId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'vote_type', type: 'smallint' })
  voteType: number; // 1: 有用, -1: 无用

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
```

### Favorite Entity

```typescript
@Entity('favorites')
@Unique(['entryId', 'userId'])
export class Favorite {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: number;

  @Column({ name: 'entry_id', type: 'bigint' })
  entryId: number;

  @ManyToOne(() => Entry)
  @JoinColumn({ name: 'entry_id' })
  entry: Entry;

  @Column({ name: 'user_id', type: 'bigint' })
  userId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
```

### EntryHeatLog Entity

```typescript
@Entity('entry_heat_logs')
@Unique(['entryId', 'date'])
export class EntryHeatLog {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: number;

  @Column({ name: 'entry_id', type: 'bigint' })
  entryId: number;

  @Column({ type: 'date' })
  date: Date;

  @Column({ name: 'view_count', type: 'int', default: 0 })
  viewCount: number;

  @Column({ name: 'upvote_count', type: 'int', default: 0 })
  upvoteCount: number;

  @Column({ name: 'downvote_count', type: 'int', default: 0 })
  downvoteCount: number;

  @Column({ name: 'favorite_count', type: 'int', default: 0 })
  favoriteCount: number;

  @Column({ name: 'share_count', type: 'int', default: 0 })
  shareCount: number;

  @Column({ name: 'comment_count', type: 'int', default: 0 })
  commentCount: number;

  @Column({ name: 'heat_score', type: 'int', default: 0 })
  heatScore: number;
}
```

## 投票服务设计

```typescript
@Injectable()
export class VoteService {
  constructor(
    @InjectRepository(Vote)
    private voteRepository: Repository<Vote>,
    @InjectRepository(Entry)
    private entryRepository: Repository<Entry>,
    private cacheService: CacheService,
  ) {}

  async vote(entryId: number, userId: number, voteType: 1 | -1) {
    // 检查是否已投票
    const existingVote = await this.voteRepository.findOne({
      where: { entryId, userId },
    });

    if (existingVote) {
      if (existingVote.voteType === voteType) {
        throw new ConflictException('已经投过票了');
      }
      // 更改投票
      existingVote.voteType = voteType;
      await this.voteRepository.save(existingVote);
    } else {
      // 新投票
      await this.voteRepository.save({
        entryId,
        userId,
        voteType,
      });
    }

    // 更新条目统计
    await this.updateEntryVoteStats(entryId);

    // 记录热度日志
    await this.recordHeatLog(entryId, voteType === 1 ? 'upvote' : 'downvote');

    return this.getVoteStats(entryId, userId);
  }

  async cancelVote(entryId: number, userId: number) {
    const vote = await this.voteRepository.findOne({
      where: { entryId, userId },
    });

    if (!vote) {
      throw new NotFoundException('未找到投票记录');
    }

    await this.voteRepository.remove(vote);
    await this.updateEntryVoteStats(entryId);

    return this.getVoteStats(entryId, userId);
  }

  private async updateEntryVoteStats(entryId: number) {
    const stats = await this.voteRepository
      .createQueryBuilder('vote')
      .select('SUM(CASE WHEN vote_type = 1 THEN 1 ELSE 0 END)', 'upvotes')
      .addSelect('SUM(CASE WHEN vote_type = -1 THEN 1 ELSE 0 END)', 'downvotes')
      .where('entry_id = :entryId', { entryId })
      .getRawOne();

    const upvotes = parseInt(stats.upvotes) || 0;
    const downvotes = parseInt(stats.downvotes) || 0;
    const total = upvotes + downvotes;
    const approvalRate = total > 0 ? (upvotes / total) * 100 : 0;

    await this.entryRepository.update(entryId, {
      upvoteCount: upvotes,
      downvoteCount: downvotes,
      approvalRate: Math.round(approvalRate * 100) / 100,
    });

    // 清除缓存
    await this.cacheService.del(`entry:detail:${entryId}`);
  }

  async getVoteStats(entryId: number, userId?: number) {
    const entry = await this.entryRepository.findOne({
      where: { id: entryId },
      select: ['upvoteCount', 'downvoteCount', 'approvalRate'],
    });

    let userVote = null;
    if (userId) {
      const vote = await this.voteRepository.findOne({
        where: { entryId, userId },
      });
      userVote = vote?.voteType || null;
    }

    return {
      upvoteCount: entry.upvoteCount,
      downvoteCount: entry.downvoteCount,
      approvalRate: entry.approvalRate,
      userVote,
    };
  }
}
```

## 热度计算服务

```typescript
@Injectable()
export class HeatService {
  constructor(
    @InjectRepository(Entry)
    private entryRepository: Repository<Entry>,
    @InjectRepository(EntryHeatLog)
    private heatLogRepository: Repository<EntryHeatLog>,
    private redisService: RedisService,
  ) {}

  // 记录浏览（使用 Redis 防重复）
  async recordView(entryId: number, userId?: number, ip?: string) {
    const today = new Date().toISOString().slice(0, 10);
    const key = `view:${entryId}:${today}`;
    const viewKey = userId ? `user:${userId}` : `ip:${ip}`;

    // 检查是否已记录
    const exists = await this.redisService.sismember(key, viewKey);
    if (!exists) {
      await this.redisService.sadd(key, viewKey);
      await this.redisService.expire(key, 86400 * 2); // 2天过期
      await this.redisService.incr(`view_count:${entryId}:${today}`);
    }
  }

  // 定时任务：每小时计算热度
  @Cron('0 * * * *')
  async calculateAllHeat() {
    const entries = await this.entryRepository.find({
      where: { reviewStatus: 'approved' },
      select: ['id'],
    });

    for (const entry of entries) {
      await this.calculateEntryHeat(entry.id);
    }
  }

  // 定时任务：每天同步日志
  @Cron('0 1 * * *')
  async syncDailyLogs() {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const dateStr = yesterday.toISOString().slice(0, 10);

    const entries = await this.entryRepository.find({
      where: { reviewStatus: 'approved' },
      select: ['id'],
    });

    for (const entry of entries) {
      await this.syncEntryDailyLog(entry.id, dateStr);
    }
  }

  private async calculateEntryHeat(entryId: number): Promise<number> {
    // 获取最近7天的日志
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const logs = await this.heatLogRepository.find({
      where: {
        entryId,
        date: MoreThan(sevenDaysAgo),
      },
    });

    // 计算衰减热度
    let decayedScore = 0;
    const today = new Date();

    for (const log of logs) {
      const daysDiff = Math.floor(
        (today.getTime() - new Date(log.date).getTime()) / (1000 * 60 * 60 * 24)
      );
      const decay = 1 / (1 + 0.1 * daysDiff);

      const dayScore =
        log.viewCount * 0.1 +
        log.upvoteCount * 5 -
        log.downvoteCount * 3 +
        log.favoriteCount * 3 +
        log.shareCount * 4 +
        log.commentCount * 2;

      decayedScore += dayScore * decay;
    }

    // 获取长期分
    const entry = await this.entryRepository.findOne({
      where: { id: entryId },
      select: ['upvoteCount', 'viewCount'],
    });

    const longTermScore = entry.upvoteCount * 0.5 + entry.viewCount * 0.01;

    const heatScore = Math.round(decayedScore + longTermScore);

    // 更新热度
    await this.entryRepository.update(entryId, { heatScore });

    return heatScore;
  }

  // 获取热门条目
  async getHotEntries(period: 'week' | 'month' | 'year', limit: number = 10) {
    const startDate = this.getPeriodStartDate(period);

    return this.entryRepository
      .createQueryBuilder('entry')
      .where('entry.review_status = :status', { status: 'approved' })
      .andWhere('entry.published_at >= :startDate', { startDate })
      .orderBy('entry.heat_score', 'DESC')
      .limit(limit)
      .getMany();
  }

  private getPeriodStartDate(period: 'week' | 'month' | 'year'): Date {
    const date = new Date();
    switch (period) {
      case 'week':
        date.setDate(date.getDate() - 7);
        break;
      case 'month':
        date.setMonth(date.getMonth() - 1);
        break;
      case 'year':
        date.setFullYear(date.getFullYear() - 1);
        break;
    }
    return date;
  }
}
```

## 前端组件设计

### 投票按钮组件

```typescript
// components/entry/VoteButton.tsx
interface VoteButtonProps {
  entryId: number;
  upvoteCount: number;
  downvoteCount: number;
  approvalRate: number;
  userVote: 1 | -1 | null;
  onVoteChange?: (stats: VoteStats) => void;
}

export const VoteButton: React.FC<VoteButtonProps> = ({
  entryId,
  upvoteCount,
  downvoteCount,
  approvalRate,
  userVote,
  onVoteChange,
}) => {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [localVote, setLocalVote] = useState(userVote);
  const [localUpvotes, setLocalUpvotes] = useState(upvoteCount);
  const [localDownvotes, setLocalDownvotes] = useState(downvoteCount);

  const handleVote = async (type: 1 | -1) => {
    if (!isAuthenticated) {
      message.info(t('common.loginRequired'));
      return;
    }

    setLoading(true);
    try {
      if (localVote === type) {
        // 取消投票
        const result = await voteApi.cancelVote(entryId);
        setLocalVote(null);
        updateLocalCounts(result);
      } else {
        // 投票或更改投票
        const result = await voteApi.vote(entryId, type);
        setLocalVote(type);
        updateLocalCounts(result);
      }
      onVoteChange?.(result);
    } catch (error) {
      message.error(t('vote.failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Space size="middle">
      <Button
        icon={<LikeOutlined />}
        className={localVote === 1 ? 'vote-active-up' : ''}
        onClick={() => handleVote(1)}
        loading={loading}
      >
        {t('entry.upvote')} {localUpvotes}
      </Button>
      <Button
        icon={<DislikeOutlined />}
        className={localVote === -1 ? 'vote-active-down' : ''}
        onClick={() => handleVote(-1)}
        loading={loading}
      >
        {t('entry.downvote')} {localDownvotes}
      </Button>
    </Space>
  );
};
```

### 热度榜单组件

```typescript
// components/entry/HotRank.tsx
interface HotRankProps {
  period?: 'week' | 'month' | 'year';
  limit?: number;
}

export const HotRank: React.FC<HotRankProps> = ({
  period = 'week',
  limit = 10,
}) => {
  const { t } = useTranslation();
  const [activePeriod, setActivePeriod] = useState(period);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHotEntries();
  }, [activePeriod]);

  const loadHotEntries = async () => {
    setLoading(true);
    try {
      const result = await entryApi.getHotEntries(activePeriod, limit);
      setEntries(result.data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card title={t('entry.hotRank')}>
      <Segmented
        options={[
          { label: t('period.week'), value: 'week' },
          { label: t('period.month'), value: 'month' },
          { label: t('period.year'), value: 'year' },
        ]}
        value={activePeriod}
        onChange={setActivePeriod}
      />
      
      <List
        loading={loading}
        dataSource={entries}
        renderItem={(entry, index) => (
          <List.Item>
            <span className="rank-number">{index + 1}</span>
            <Link to={`/entries/${entry.id}`}>{entry.title}</Link>
            <span className="heat-score">
              <FireOutlined /> {entry.heatScore}
            </span>
          </List.Item>
        )}
      />
    </Card>
  );
};
```

## 参考文档

- #[[file:docs/API接口文档.md]]
- #[[file:docs/产品设计完善版.md]]
