# 华夏微观民俗文化传承平台

一个公益性质的中国民俗文化记录与传承平台，旨在记录中国各地微观民俗文化。

## 项目简介

本平台采用社区驱动的方式，让用户可以投稿、编辑、投票和讨论各地民俗文化条目。通过投票机制计算条目的"认可度"，通过综合指标计算"热度"，帮助用户发现高质量的民俗文化内容。

### 核心功能

- 📝 **条目管理**: 创建、编辑、版本控制
- 🗳️ **投票系统**: 有用/无用投票，认可度计算
- 🔥 **热度系统**: 综合浏览、投票、收藏等计算热度
- 🗺️ **地图视图**: 按地域浏览民俗分布
- 📅 **节气日历**: 按24节气浏览相关民俗
- 🔍 **智能搜索**: 多维度筛选和搜索
- 🌍 **国际化**: 支持中文、英文、印地语、西班牙语、法语
- 🎨 **主题切换**: 支持明暗主题和字号调整

## 技术栈

### 前端
- React 18 + TypeScript
- Vite
- React Router v6
- Zustand (状态管理)
- Ant Design + Tailwind CSS
- react-i18next (国际化)

### 后端
- NestJS
- PostgreSQL + TypeORM
- Redis (缓存)
- ElasticSearch (搜索)
- MinIO (对象存储)
- JWT (认证)

## 快速开始

### 前置要求

- Node.js 18+
- Docker & Docker Compose
- Git

### 1. 克隆项目

```bash
git clone <repository-url>
cd folklore-platform
```

### 2. 启动基础服务

```bash
docker-compose up -d
```

这将启动:
- PostgreSQL (端口 5432)
- Redis (端口 6379)
- ElasticSearch (端口 9200)
- MinIO (端口 9000, 控制台 9001)

### 3. 启动后端

```bash
cd backend
npm install
cp .env.example .env.local
npm run seed  # 初始化种子数据
npm run start:dev
```

后端服务: http://localhost:3000
API 文档: http://localhost:3000/api/docs

### 4. 启动前端

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

前端服务: http://localhost:5173

## 项目结构

```
.
├── frontend/           # 前端项目
├── backend/            # 后端项目
├── docs/               # 项目文档
├── docker-compose.yml  # Docker 编排
└── README.md
```

## 默认账号

- 管理员: admin@folklore.com / admin123456

## 文档

- [产品设计文档](docs/产品设计完善版.md)
- [功能需求列表](docs/功能需求列表.md)
- [数据库设计](docs/数据库设计.md)
- [技术架构设计](docs/技术架构设计.md)
- [API 接口文档](docs/API接口文档.md)
- [UI 设计规范](docs/UI设计规范.md)
- [开发规范](docs/开发规范.md)
- [项目宪章](docs/项目宪章.md)

## 贡献指南

欢迎贡献代码！请阅读 [CONTRIBUTING.md](CONTRIBUTING.md) 了解详情。

## 许可证

本项目采用 MIT 许可证 - 详见 [LICENSE](LICENSE) 文件。
