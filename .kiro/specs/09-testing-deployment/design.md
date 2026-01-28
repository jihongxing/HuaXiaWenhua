# Sprint 8: 测试与部署 - 设计文档

## 技术设计

### 1. 测试架构

```
┌─────────────────────────────────────────────────────────────┐
│                      测试金字塔                              │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│                        ┌─────┐                              │
│                       /  E2E  \                             │
│                      /─────────\                            │
│                     /  集成测试  \                           │
│                    /─────────────\                          │
│                   /    单元测试    \                         │
│                  /─────────────────\                        │
│                                                             │
│  测试工具：                                                  │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  后端：Jest + Supertest                              │   │
│  │  前端：Vitest + React Testing Library               │   │
│  │  E2E：Playwright                                    │   │
│  │  性能：k6 / Artillery                               │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 2. 部署架构

```
┌─────────────────────────────────────────────────────────────┐
│                      生产环境架构                            │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                    Nginx (反向代理)                  │   │
│  │  - SSL 终止  - 静态资源  - 负载均衡  - 缓存         │   │
│  └─────────────────────────────────────────────────────┘   │
│                          │                                  │
│         ┌────────────────┼────────────────┐                │
│         ▼                ▼                ▼                │
│  ┌───────────┐    ┌───────────┐    ┌───────────┐          │
│  │  Frontend │    │  Backend  │    │  Backend  │          │
│  │  (静态)   │    │  (API-1)  │    │  (API-2)  │          │
│  └───────────┘    └───────────┘    └───────────┘          │
│                          │                                  │
│         ┌────────────────┼────────────────┐                │
│         ▼                ▼                ▼                │
│  ┌───────────┐    ┌───────────┐    ┌───────────┐          │
│  │PostgreSQL │    │   Redis   │    │   MinIO   │          │
│  │  (主从)   │    │  (集群)   │    │  (集群)   │          │
│  └───────────┘    └───────────┘    └───────────┘          │
│         │                                                   │
│         ▼                                                   │
│  ┌───────────┐                                             │
│  │ElasticSearch│                                           │
│  │  (集群)    │                                            │
│  └───────────┘                                             │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 3. CI/CD 流水线

```
┌─────────────────────────────────────────────────────────────┐
│                      CI/CD 流水线                           │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐ │
│  │  Push   │───►│  Build  │───►│  Test   │───►│ Deploy  │ │
│  │ 代码提交 │    │  构建   │    │  测试   │    │  部署   │ │
│  └─────────┘    └─────────┘    └─────────┘    └─────────┘ │
│                                                             │
│  构建阶段：                                                  │
│  - 安装依赖                                                  │
│  - 代码检查 (ESLint)                                        │
│  - 类型检查 (TypeScript)                                    │
│  - 构建镜像                                                  │
│                                                             │
│  测试阶段：                                                  │
│  - 单元测试                                                  │
│  - 集成测试                                                  │
│  - E2E 测试                                                 │
│                                                             │
│  部署阶段：                                                  │
│  - 推送镜像到仓库                                            │
│  - 部署到测试环境                                            │
│  - 部署到生产环境                                            │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 4. 监控架构

```
┌─────────────────────────────────────────────────────────────┐
│                      监控架构                               │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                  应用服务                            │   │
│  │  - 指标暴露 (/metrics)                              │   │
│  │  - 健康检查 (/health)                               │   │
│  │  - 日志输出 (JSON)                                  │   │
│  └─────────────────────────────────────────────────────┘   │
│                          │                                  │
│         ┌────────────────┼────────────────┐                │
│         ▼                ▼                ▼                │
│  ┌───────────┐    ┌───────────┐    ┌───────────┐          │
│  │Prometheus │    │   Loki    │    │  Grafana  │          │
│  │ 指标收集  │    │ 日志收集  │    │  可视化   │          │
│  └───────────┘    └───────────┘    └───────────┘          │
│         │                │                │                │
│         └────────────────┼────────────────┘                │
│                          ▼                                  │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                  告警管理                            │   │
│  │  - 邮件通知  - 钉钉/企微  - PagerDuty              │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## Docker 配置

### 前端 Dockerfile

```dockerfile
# 构建阶段
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# 生产阶段
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### 后端 Dockerfile

```dockerfile
# 构建阶段
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# 生产阶段
FROM node:18-alpine
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY package*.json ./
EXPOSE 3000
CMD ["node", "dist/main.js"]
```

### Docker Compose

```yaml
version: '3.8'

services:
  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend

  backend:
    build: ./backend
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://user:pass@postgres:5432/folklore
      - REDIS_URL=redis://redis:6379
    depends_on:
      - postgres
      - redis

  postgres:
    image: postgres:15-alpine
    volumes:
      - postgres_data:/var/lib/postgresql/data
    environment:
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=pass
      - POSTGRES_DB=folklore

  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data

  minio:
    image: minio/minio
    volumes:
      - minio_data:/data
    command: server /data --console-address ":9001"

  elasticsearch:
    image: elasticsearch:8.11.0
    environment:
      - discovery.type=single-node
    volumes:
      - es_data:/usr/share/elasticsearch/data

volumes:
  postgres_data:
  redis_data:
  minio_data:
  es_data:
```

## 测试示例

### 后端单元测试

```typescript
// entry.service.spec.ts
describe('EntryService', () => {
  let service: EntryService;
  let repository: MockRepository<Entry>;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        EntryService,
        { provide: getRepositoryToken(Entry), useClass: MockRepository },
      ],
    }).compile();

    service = module.get<EntryService>(EntryService);
    repository = module.get(getRepositoryToken(Entry));
  });

  describe('create', () => {
    it('should create an entry', async () => {
      const dto = { title: '测试条目', ... };
      const result = await service.create(dto, userId);
      expect(result.title).toBe(dto.title);
      expect(result.reviewStatus).toBe('pending');
    });
  });
});
```

### 前端组件测试

```typescript
// EntryCard.test.tsx
describe('EntryCard', () => {
  it('renders entry title', () => {
    const entry = { id: 1, title: '测试条目', ... };
    render(<EntryCard entry={entry} />);
    expect(screen.getByText('测试条目')).toBeInTheDocument();
  });

  it('handles click event', async () => {
    const onClick = vi.fn();
    render(<EntryCard entry={entry} onClick={onClick} />);
    await userEvent.click(screen.getByRole('article'));
    expect(onClick).toHaveBeenCalled();
  });
});
```

### E2E 测试

```typescript
// entry.e2e.spec.ts
test('user can create entry', async ({ page }) => {
  // 登录
  await page.goto('/login');
  await page.fill('[name="email"]', 'test@example.com');
  await page.fill('[name="password"]', 'password');
  await page.click('button[type="submit"]');

  // 创建条目
  await page.goto('/submit');
  await page.fill('[name="title"]', '测试民俗条目');
  await page.selectOption('[name="solarTermId"]', '1');
  // ...填写其他字段
  await page.click('button[type="submit"]');

  // 验证
  await expect(page).toHaveURL(/\/entry\/\d+/);
  await expect(page.locator('h1')).toContainText('测试民俗条目');
});
```

## 监控指标

### 应用指标

| 指标 | 描述 | 告警阈值 |
|-----|------|---------|
| http_request_duration_seconds | 请求响应时间 | P95 > 500ms |
| http_requests_total | 请求总数 | - |
| http_request_errors_total | 错误请求数 | 错误率 > 1% |
| nodejs_heap_size_bytes | 堆内存使用 | > 1GB |
| db_query_duration_seconds | 数据库查询时间 | P95 > 100ms |

### 业务指标

| 指标 | 描述 |
|-----|------|
| entries_created_total | 创建条目数 |
| users_registered_total | 注册用户数 |
| votes_cast_total | 投票数 |
| searches_total | 搜索次数 |

## 参考文档

- #[[file:docs/技术架构设计.md]]
- #[[file:docs/开发规范.md]]
