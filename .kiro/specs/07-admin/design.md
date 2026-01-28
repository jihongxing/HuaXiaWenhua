# Sprint 6: 管理后台 - 设计文档

## 技术设计

### 1. 管理后台架构

```
┌─────────────────────────────────────────────────────────────┐
│                      管理后台架构                            │
├─────────────────────────────────────────────────────────────┤
│  前端页面                                                    │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │ ReviewPage  │  │ ReportPage  │  │  UserPage   │         │
│  │   审核管理   │  │  举报管理   │  │  用户管理   │         │
│  └─────────────┘  └─────────────┘  └─────────────┘         │
│  ┌─────────────┐  ┌─────────────┐                          │
│  │ StatsPage   │  │ AdminLayout │                          │
│  │  数据统计   │  │  后台布局   │                          │
│  └─────────────┘  └─────────────┘                          │
│         │                │                │                 │
│         └────────────────┼────────────────┘                 │
│                          ▼                                  │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Admin Service (前端)                    │   │
│  │  - 审核管理  - 举报处理  - 用户管理  - 统计数据      │   │
│  └─────────────────────────────────────────────────────┘   │
│                          │                                  │
├──────────────────────────┼──────────────────────────────────┤
│                          ▼                                  │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Admin Controller                        │   │
│  │  GET /admin/reviews      - 待审核列表                │   │
│  │  POST /admin/reviews/:id/approve - 审核通过          │   │
│  │  POST /admin/reviews/:id/reject  - 审核拒绝          │   │
│  │  GET /admin/reports      - 举报列表                  │   │
│  │  POST /admin/reports/:id/handle  - 处理举报          │   │
│  │  GET /admin/users        - 用户列表                  │   │
│  │  PUT /admin/users/:id/status     - 更新用户状态      │   │
│  │  PUT /admin/users/:id/role       - 更新用户角色      │   │
│  │  GET /admin/statistics   - 数据统计                  │   │
│  └─────────────────────────────────────────────────────┘   │
│                          │                                  │
│                          ▼                                  │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Admin Service (后端)                    │   │
│  │  - ReviewService  - ReportService                    │   │
│  │  - UserAdminService  - StatisticsService             │   │
│  └─────────────────────────────────────────────────────┘   │
│                          │                                  │
│         ┌────────────────┼────────────────┐                │
│         ▼                ▼                ▼                │
│  ┌───────────┐    ┌───────────┐    ┌───────────┐          │
│  │PostgreSQL │    │   Redis   │    │ 操作日志  │          │
│  │  数据存储  │    │  统计缓存  │    │           │          │
│  └───────────┘    └───────────┘    └───────────┘          │
└─────────────────────────────────────────────────────────────┘
```

### 2. 权限控制设计

```
┌─────────────────────────────────────────────────────────────┐
│                      权限控制                               │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  角色定义：                                                  │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  user      - 普通用户                                │   │
│  │  reviewer  - 审核员（可审核条目）                     │   │
│  │  admin     - 管理员（全部权限）                       │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  权限矩阵：                                                  │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  功能              │ user │ reviewer │ admin │      │   │
│  │  ─────────────────────────────────────────────      │   │
│  │  审核条目          │  ✗   │    ✓     │   ✓   │      │   │
│  │  处理举报          │  ✗   │    ✗     │   ✓   │      │   │
│  │  管理用户          │  ✗   │    ✗     │   ✓   │      │   │
│  │  查看统计          │  ✗   │    ✓     │   ✓   │      │   │
│  │  设置角色          │  ✗   │    ✗     │   ✓   │      │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## 数据模型

### 审核记录表 (review_logs)

```sql
CREATE TABLE review_logs (
    id SERIAL PRIMARY KEY,
    entry_id INTEGER REFERENCES entries(id),
    revision_id INTEGER REFERENCES entry_revisions(id),
    reviewer_id INTEGER NOT NULL REFERENCES users(id),
    action VARCHAR(20) NOT NULL, -- approve/reject/revision
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_review_logs_entry ON review_logs(entry_id);
CREATE INDEX idx_review_logs_reviewer ON review_logs(reviewer_id);
```

### 操作日志表 (admin_logs)

```sql
CREATE TABLE admin_logs (
    id SERIAL PRIMARY KEY,
    admin_id INTEGER NOT NULL REFERENCES users(id),
    action VARCHAR(50) NOT NULL,
    target_type VARCHAR(50),
    target_id INTEGER,
    details JSONB,
    ip_address VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_admin_logs_admin ON admin_logs(admin_id);
CREATE INDEX idx_admin_logs_action ON admin_logs(action);
CREATE INDEX idx_admin_logs_created ON admin_logs(created_at);
```

## API 设计

### 审核接口

| 方法 | 路径 | 描述 | 权限 |
|-----|------|------|------|
| GET | /admin/reviews | 获取待审核列表 | reviewer+ |
| GET | /admin/reviews/:id | 获取审核详情 | reviewer+ |
| POST | /admin/reviews/:id/approve | 审核通过 | reviewer+ |
| POST | /admin/reviews/:id/reject | 审核拒绝 | reviewer+ |
| POST | /admin/reviews/:id/revision | 退回修改 | reviewer+ |

### 举报接口

| 方法 | 路径 | 描述 | 权限 |
|-----|------|------|------|
| GET | /admin/reports | 获取举报列表 | admin |
| GET | /admin/reports/:id | 获取举报详情 | admin |
| POST | /admin/reports/:id/handle | 处理举报 | admin |

### 用户管理接口

| 方法 | 路径 | 描述 | 权限 |
|-----|------|------|------|
| GET | /admin/users | 获取用户列表 | admin |
| GET | /admin/users/:id | 获取用户详情 | admin |
| PUT | /admin/users/:id/status | 更新用户状态 | admin |
| PUT | /admin/users/:id/role | 更新用户角色 | admin |

### 统计接口

| 方法 | 路径 | 描述 | 权限 |
|-----|------|------|------|
| GET | /admin/statistics | 获取统计数据 | reviewer+ |
| GET | /admin/statistics/trends | 获取趋势数据 | reviewer+ |
| GET | /admin/statistics/distribution | 获取分布数据 | reviewer+ |

## 组件设计

### AdminLayout 组件

```typescript
interface AdminLayoutProps {
  children: React.ReactNode;
}

// 功能：
// - 侧边导航菜单
// - 顶部信息栏（用户信息、退出）
// - 内容区域
// - 响应式折叠菜单
```

### ReviewList 组件

```typescript
interface ReviewListProps {
  type?: 'entry' | 'revision' | 'all';
  onSelect?: (review: Review) => void;
}

// 功能：
// - 显示待审核列表
// - Tab 切换（条目/编辑）
// - 分页
// - 显示待审核数量
```

### ReviewDetail 组件

```typescript
interface ReviewDetailProps {
  reviewId: number;
  onApprove?: () => void;
  onReject?: () => void;
  onRevision?: () => void;
}

// 功能：
// - 显示条目完整内容
// - 编辑时显示差异对比
// - 审核操作按钮
// - 审核意见输入
```

### DiffViewer 组件

```typescript
interface DiffViewerProps {
  oldContent: string;
  newContent: string;
}

// 功能：
// - 并排显示新旧内容
// - 高亮差异部分
// - 支持展开/折叠
```

### ReportList 组件

```typescript
interface ReportListProps {
  status?: 'pending' | 'resolved' | 'ignored';
  targetType?: 'entry' | 'comment' | 'user';
}

// 功能：
// - 显示举报列表
// - 筛选功能
// - 分页
```

### ReportDetail 组件

```typescript
interface ReportDetailProps {
  reportId: number;
  onHandle?: (action: string, result: string) => void;
}

// 功能：
// - 显示举报详情
// - 显示被举报内容
// - 处理操作
```

### UserList 组件

```typescript
interface UserListProps {
  onSelect?: (user: User) => void;
}

// 功能：
// - 用户列表表格
// - 搜索功能
// - 筛选功能
// - 分页
```

### UserDetail 组件

```typescript
interface UserDetailProps {
  userId: number;
  onStatusChange?: () => void;
  onRoleChange?: () => void;
}

// 功能：
// - 显示用户详情
// - 显示贡献统计
// - 状态管理操作
// - 角色管理操作
```

### StatsDashboard 组件

```typescript
interface StatsDashboardProps {
  dateRange?: [Date, Date];
}

// 功能：
// - 数据概览卡片
// - 趋势图表
// - 分布图表
// - 时间范围选择
```

### StatsCard 组件

```typescript
interface StatsCardProps {
  title: string;
  value: number;
  change?: number;
  icon?: React.ReactNode;
}

// 功能：
// - 显示统计数值
// - 显示变化趋势
// - 图标展示
```

### TrendChart 组件

```typescript
interface TrendChartProps {
  data: { date: string; value: number }[];
  title: string;
}

// 功能：
// - 折线图展示
// - 时间轴
// - 数值提示
```

### DistributionChart 组件

```typescript
interface DistributionChartProps {
  data: { name: string; value: number }[];
  title: string;
  type?: 'pie' | 'bar';
}

// 功能：
// - 饼图/柱状图展示
// - 图例
// - 数值标签
```

## 业务逻辑

### 审核流程

```
1. 用户提交条目/编辑
2. 条目进入待审核队列
3. 审核员查看待审核列表
4. 审核员查看条目详情
5. 审核员做出决定：
   - 通过：条目发布，通知用户
   - 拒绝：条目标记为拒绝，通知用户原因
   - 退回：条目标记为待修改，通知用户修改建议
6. 记录审核日志
```

### 举报处理流程

```
1. 用户提交举报
2. 举报进入待处理队列
3. 管理员查看举报详情
4. 管理员查看被举报内容
5. 管理员做出处理：
   - 删除内容：删除被举报内容
   - 警告用户：向被举报用户发送警告
   - 封禁用户：封禁被举报用户
   - 忽略举报：标记举报为无效
6. 记录处理结果
7. 通知举报人处理结果（可选）
```

### 用户状态管理

```
用户状态：
- active: 正常
- muted: 禁言（不能发表评论）
- banned: 封禁（不能登录）

状态转换：
- active -> muted: 禁言，设置禁言时长
- active -> banned: 封禁
- muted -> active: 解除禁言
- banned -> active: 解除封禁
```

### 统计数据计算

```sql
-- 今日新增条目
SELECT COUNT(*) FROM entries 
WHERE DATE(created_at) = CURRENT_DATE;

-- 今日新增用户
SELECT COUNT(*) FROM users 
WHERE DATE(created_at) = CURRENT_DATE;

-- 按地域统计
SELECT r.name, COUNT(e.id) as count
FROM entries e
JOIN regions r ON e.province_id = r.id
GROUP BY r.id, r.name
ORDER BY count DESC;

-- 按节气统计
SELECT st.name, COUNT(e.id) as count
FROM entries e
JOIN solar_terms st ON e.solar_term_id = st.id
GROUP BY st.id, st.name
ORDER BY st.order;
```

## 参考文档

- #[[file:docs/API接口文档.md]]
- #[[file:docs/数据库设计.md]]
- #[[file:docs/UI设计规范.md]]
