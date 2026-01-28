# 华夏微观民俗文化传承平台 - 前端

基于 React + TypeScript + Vite 构建的前端应用。

## 技术栈

- **框架**: React 18
- **构建工具**: Vite
- **语言**: TypeScript
- **路由**: React Router v6
- **状态管理**: Zustand
- **UI 组件**: Ant Design
- **样式**: Tailwind CSS
- **国际化**: react-i18next
- **HTTP 客户端**: Axios

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

```bash
cp .env.example .env.local
# 编辑 .env.local 配置 API 地址等信息
```

### 3. 启动开发服务器

```bash
npm run dev
```

## 可用脚本

- `npm run dev` - 启动开发服务器
- `npm run build` - 构建生产版本
- `npm run preview` - 预览生产构建
- `npm run lint` - 代码检查

## 目录结构

```
src/
├── api/              # API 请求
│   ├── client.ts     # Axios 实例
│   ├── auth.ts       # 认证 API
│   ├── entry.ts      # 条目 API
│   ├── user.ts       # 用户 API
│   └── types.ts      # 类型定义
├── components/       # 组件
│   ├── common/       # 通用组件
│   ├── entry/        # 条目相关组件
│   ├── search/       # 搜索相关组件
│   ├── user/         # 用户相关组件
│   └── layout/       # 布局组件
├── hooks/            # 自定义 Hooks
├── locales/          # 国际化文件
│   ├── zh-CN/        # 中文
│   └── en/           # 英文
├── pages/            # 页面组件
├── store/            # 状态管理
├── styles/           # 全局样式
├── types/            # 类型定义
├── utils/            # 工具函数
├── App.tsx           # 根组件
├── main.tsx          # 入口文件
├── router.tsx        # 路由配置
└── i18n.ts           # 国际化配置
```

## 功能特性

- ✅ 明暗主题切换
- ✅ 多语言支持 (中文/英文/印地语/西班牙语/法语)
- ✅ 字号调整
- ✅ 响应式设计
- ✅ 路由懒加载

## 环境变量

| 变量 | 说明 | 默认值 |
|-----|------|-------|
| VITE_API_BASE_URL | API 基础地址 | http://localhost:3000/api/v1 |
| VITE_CDN_URL | CDN 地址 | http://localhost:9000 |
| VITE_APP_TITLE | 应用标题 | 华夏微观民俗文化传承平台 |
