# Sprint 0: 项目初始化 - 任务列表

## 任务清单

### TASK-1: 前端项目创建
- [ ] 使用 Vite 创建 React + TypeScript 项目
- [ ] 安装核心依赖 (react-router-dom, zustand, axios)
- [ ] 安装 UI 依赖 (antd, @ant-design/icons)
- [ ] 安装 Tailwind CSS 并配置
- [ ] 安装国际化依赖 (react-i18next, i18next)
- [ ] 创建目录结构
- [ ] 配置路径别名 (@/)
- [ ] 创建 .env.example 文件

### TASK-2: 前端基础配置
- [ ] 配置 Axios 实例和拦截器
- [ ] 配置 React Router 路由
- [ ] 配置 Zustand 状态管理
- [ ] 配置 i18n 国际化
- [ ] 创建全局样式和 CSS 变量
- [ ] 创建主题配置 (明暗主题)
- [ ] 创建字号配置

### TASK-3: 后端项目创建
- [ ] 使用 NestJS CLI 创建项目
- [ ] 安装数据库依赖 (@nestjs/typeorm, pg)
- [ ] 安装缓存依赖 (@nestjs/cache-manager, cache-manager-redis-store)
- [ ] 安装搜索依赖 (@nestjs/elasticsearch)
- [ ] 安装存储依赖 (minio)
- [ ] 安装认证依赖 (@nestjs/jwt, @nestjs/passport, passport-jwt)
- [ ] 安装验证依赖 (class-validator, class-transformer)
- [ ] 安装文档依赖 (@nestjs/swagger)
- [ ] 创建目录结构

### TASK-4: 后端基础配置
- [ ] 配置 TypeORM 数据库连接
- [ ] 配置 Redis 缓存模块
- [ ] 配置 ElasticSearch 模块
- [ ] 配置 MinIO 模块
- [ ] 配置 Swagger 文档
- [ ] 创建全局异常过滤器
- [ ] 创建请求日志拦截器
- [ ] 创建响应格式拦截器
- [ ] 创建 .env.example 文件

### TASK-5: Docker 环境配置
- [ ] 创建 docker-compose.yml
- [ ] 配置 PostgreSQL 服务
- [ ] 配置 Redis 服务
- [ ] 配置 ElasticSearch 服务
- [ ] 配置 MinIO 服务
- [ ] 创建 .dockerignore 文件
- [ ] 编写启动脚本

### TASK-6: 数据库实体创建
- [ ] 创建 User 实体
- [ ] 创建 Region 实体
- [ ] 创建 SolarTerm 实体
- [ ] 创建 Category 实体
- [ ] 创建 Entry 实体
- [ ] 创建 EntryRevision 实体
- [ ] 创建 Media 实体
- [ ] 创建 Vote 实体
- [ ] 创建 Favorite 实体
- [ ] 创建 Comment 实体
- [ ] 创建 Notification 实体
- [ ] 创建 Report 实体
- [ ] 创建 SystemConfig 实体
- [ ] 创建 AdminLog 实体

### TASK-7: 数据库迁移
- [ ] 创建迁移脚本
- [ ] 运行迁移创建表结构
- [ ] 验证表结构正确性

### TASK-8: 种子数据
- [ ] 创建节气种子数据 (24条)
- [ ] 创建分类种子数据 (7大类 + 二级分类)
- [ ] 准备行政区划数据文件
- [ ] 创建行政区划导入脚本
- [ ] 创建管理员账号种子数据
- [ ] 运行种子数据脚本

### TASK-9: 代码规范配置
- [ ] 配置前端 ESLint
- [ ] 配置后端 ESLint
- [ ] 配置 Prettier
- [ ] 配置 Husky
- [ ] 配置 lint-staged
- [ ] 配置 Commitlint
- [ ] 测试 Git Hooks

### TASK-10: 项目文档
- [ ] 创建前端 README.md
- [ ] 创建后端 README.md
- [ ] 创建根目录 README.md
- [ ] 创建 CONTRIBUTING.md
- [ ] 创建 LICENSE 文件

## 完成标准

- [ ] 前端项目可以正常启动 (`npm run dev`)
- [ ] 后端项目可以正常启动 (`npm run start:dev`)
- [ ] Docker 环境可以一键启动 (`docker-compose up -d`)
- [ ] 数据库表结构创建成功
- [ ] 种子数据导入成功
- [ ] 代码提交触发 lint 检查
- [ ] Swagger 文档可以访问

## 参考文档

- #[[file:.kiro/specs/01-project-init/design.md]]
- #[[file:docs/技术架构设计.md]]
- #[[file:docs/数据库设计.md]]
