# 部署指南

## 环境要求

- Node.js >= 18
- PostgreSQL >= 14
- Redis >= 6
- MinIO (可选，用于对象存储)
- Elasticsearch >= 8 (可选，用于全文搜索)

## 部署前检查清单

### 1. 环境变量配置

复制 `.env.example` 到 `.env.local` 并配置：

```bash
# 必填项
DATABASE_HOST=your_db_host
DATABASE_USER=your_db_user
DATABASE_PASSWORD=your_secure_password
DATABASE_NAME=folklore
JWT_SECRET=your_jwt_secret_min_32_chars_long

# CORS配置（生产域名）
CORS_ORIGIN=https://yourdomain.com

# 速率限制
RATE_LIMIT_TTL=60000
RATE_LIMIT_MAX=100

# Redis
REDIS_HOST=your_redis_host
REDIS_PORT=6379
REDIS_PASSWORD=your_redis_password
```

### 2. 数据库初始化

```bash
# 运行迁移
npm run migration:run

# 运行索引创建
npm run migration:run

# 初始化种子数据
npm run seed
```

### 3. 安全检查

- [ ] JWT_SECRET 使用强随机字符串（≥32字符）
- [ ] 数据库密码足够复杂
- [ ] CORS_ORIGIN 配置正确的生产域名
- [ ] NODE_ENV=production
- [ ] 所有默认凭证已更改
- [ ] Redis 配置了密码
- [ ] 文件上传目录权限正确

### 4. 性能优化

- [ ] 数据库连接池已配置
- [ ] Redis 缓存已启用
- [ ] 静态资源使用 CDN
- [ ] 启用 gzip 压缩
- [ ] 配置反向代理（Nginx）

### 5. 监控和日志

- [ ] 配置日志收集
- [ ] 设置错误监控
- [ ] 配置性能监控
- [ ] 设置告警规则

## 部署步骤

### 使用 PM2 部署

```bash
# 安装依赖
npm ci --production

# 构建
npm run build

# 启动
pm2 start dist/main.js --name folklore-api

# 查看日志
pm2 logs folklore-api

# 重启
pm2 restart folklore-api
```

### 使用 Docker 部署

```bash
# 构建镜像
docker build -t folklore-api .

# 运行容器
docker run -d \
  --name folklore-api \
  -p 3000:3000 \
  --env-file .env.local \
  folklore-api

# 查看日志
docker logs -f folklore-api
```

### 使用 Docker Compose

```bash
# 启动所有服务
docker-compose up -d

# 查看状态
docker-compose ps

# 查看日志
docker-compose logs -f api
```

## 数据库迁移

### 创建新迁移

```bash
npm run migration:generate -- -n MigrationName
```

### 运行迁移

```bash
npm run migration:run
```

### 回滚迁移

```bash
npm run migration:revert
```

## 性能调优

### 数据库优化

1. 定期执行 VACUUM
2. 更新统计信息
3. 监控慢查询
4. 优化索引

### Redis 优化

1. 配置合适的内存限制
2. 设置合理的过期策略
3. 监控内存使用

### 应用优化

1. 启用集群模式
2. 配置负载均衡
3. 使用缓存策略
4. 优化数据库查询

## 备份策略

### 数据库备份

```bash
# 每日备份
pg_dump -h localhost -U folklore folklore > backup_$(date +%Y%m%d).sql

# 恢复
psql -h localhost -U folklore folklore < backup_20240101.sql
```

### Redis 备份

```bash
# 手动保存
redis-cli SAVE

# 自动备份（配置 redis.conf）
save 900 1
save 300 10
save 60 10000
```

## 监控指标

### 应用指标

- 请求响应时间
- 错误率
- 并发连接数
- 内存使用
- CPU 使用

### 数据库指标

- 连接数
- 查询响应时间
- 慢查询数量
- 缓存命中率

### Redis 指标

- 内存使用
- 命中率
- 连接数
- 操作延迟

## 故障排查

### 常见问题

1. **数据库连接失败**
   - 检查数据库服务状态
   - 验证连接配置
   - 检查防火墙规则

2. **Redis 连接失败**
   - 检查 Redis 服务状态
   - 验证密码配置
   - 检查网络连接

3. **文件上传失败**
   - 检查目录权限
   - 验证文件大小限制
   - 检查磁盘空间

4. **性能问题**
   - 检查数据库索引
   - 优化慢查询
   - 增加缓存
   - 扩展服务器资源

## 安全建议

1. 定期更新依赖包
2. 使用 HTTPS
3. 配置防火墙
4. 限制 API 访问频率
5. 定期审计日志
6. 备份加密
7. 使用强密码策略
8. 启用双因素认证（管理员）

## 回滚计划

1. 保留最近3个版本的备份
2. 记录每次部署的变更
3. 准备回滚脚本
4. 测试回滚流程

## 联系支持

- 技术文档：docs/
- 问题反馈：GitHub Issues
- 紧急联系：[联系方式]
