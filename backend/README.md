# 华夏微观民俗文化传承平台 - 后端

基于 NestJS 构建的后端 API 服务。

## 技术栈

- **框架**: NestJS
- **数据库**: PostgreSQL + TypeORM
- **缓存**: Redis
- **搜索**: ElasticSearch
- **存储**: MinIO
- **认证**: JWT + Passport

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

```bash
cp .env.example .env.local
# 编辑 .env.local 配置数据库等信息
```

### 3. 启动依赖服务

```bash
# 在项目根目录
docker-compose up -d
```

### 4. 运行种子数据

```bash
npm run seed
```

### 5. 启动开发服务器

```bash
npm run start:dev
```

## 可用脚本

- `npm run start` - 启动生产服务器
- `npm run start:dev` - 启动开发服务器（热重载）
- `npm run start:debug` - 启动调试模式
- `npm run build` - 构建项目
- `npm run seed` - 运行种子数据
- `npm run lint` - 代码检查
- `npm run test` - 运行测试

## API 文档

启动服务后访问: http://localhost:3000/api/docs

## 目录结构

```
src/
├── common/           # 通用模块
│   ├── decorators/   # 自定义装饰器
│   ├── filters/      # 异常过滤器
│   ├── guards/       # 守卫
│   ├── interceptors/ # 拦截器
│   └── pipes/        # 管道
├── config/           # 配置文件
├── database/         # 数据库相关
│   ├── entities/     # 实体定义
│   ├── migrations/   # 迁移脚本
│   └── seeds/        # 种子数据
├── modules/          # 业务模块
│   ├── auth/         # 认证模块
│   ├── user/         # 用户模块
│   ├── entry/        # 条目模块
│   └── ...
├── shared/           # 共享服务
├── app.module.ts     # 根模块
└── main.ts           # 入口文件
```

## 环境变量

| 变量 | 说明 | 默认值 |
|-----|------|-------|
| PORT | 服务端口 | 3000 |
| DATABASE_HOST | 数据库主机 | localhost |
| DATABASE_PORT | 数据库端口 | 5432 |
| DATABASE_USER | 数据库用户 | folklore |
| DATABASE_PASSWORD | 数据库密码 | folklore_dev |
| DATABASE_NAME | 数据库名 | folklore |
| REDIS_HOST | Redis 主机 | localhost |
| REDIS_PORT | Redis 端口 | 6379 |
| JWT_SECRET | JWT 密钥 | - |
| JWT_EXPIRES_IN | JWT 过期时间 | 7d |
