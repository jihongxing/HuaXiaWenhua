# Sprint 0: 项目初始化 - 设计文档

## 项目结构设计

### 前端项目结构

```
frontend/
├── public/
│   ├── favicon.ico
│   └── locales/                # 国际化文件
│       ├── zh-CN/
│       ├── en/
│       ├── hi/
│       ├── es/
│       └── fr/
├── src/
│   ├── api/                    # API 请求
│   │   ├── client.ts           # Axios 实例
│   │   ├── auth.ts
│   │   ├── entry.ts
│   │   ├── user.ts
│   │   └── types.ts
│   ├── components/             # 组件
│   │   ├── common/
│   │   ├── entry/
│   │   ├── search/
│   │   ├── user/
│   │   └── layout/
│   ├── hooks/                  # 自定义 Hooks
│   │   ├── useAuth.ts
│   │   ├── useTheme.ts
│   │   └── useFontSize.ts
│   ├── pages/                  # 页面
│   ├── store/                  # 状态管理
│   │   ├── authStore.ts
│   │   └── settingsStore.ts
│   ├── styles/                 # 全局样式
│   │   ├── globals.css
│   │   └── variables.css
│   ├── types/                  # 类型定义
│   ├── utils/                  # 工具函数
│   ├── constants/              # 常量
│   ├── App.tsx
│   ├── main.tsx
│   ├── router.tsx
│   └── i18n.ts
├── .env.example
├── .eslintrc.cjs
├── .prettierrc
├── tailwind.config.js
├── tsconfig.json
├── vite.config.ts
└── package.json
```

### 后端项目结构

```
backend/
├── src/
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.module.ts
│   │   │   ├── dto/
│   │   │   ├── guards/
│   │   │   └── strategies/
│   │   ├── user/
│   │   ├── entry/
│   │   ├── vote/
│   │   ├── comment/
│   │   ├── media/
│   │   ├── search/
│   │   └── admin/
│   ├── common/
│   │   ├── decorators/
│   │   ├── filters/
│   │   ├── guards/
│   │   ├── interceptors/
│   │   └── pipes/
│   ├── config/
│   │   ├── database.config.ts
│   │   ├── redis.config.ts
│   │   ├── elasticsearch.config.ts
│   │   └── minio.config.ts
│   ├── database/
│   │   ├── entities/
│   │   ├── migrations/
│   │   └── seeds/
│   ├── shared/
│   │   ├── redis/
│   │   ├── elasticsearch/
│   │   └── minio/
│   ├── app.module.ts
│   └── main.ts
├── test/
├── .env.example
├── nest-cli.json
├── tsconfig.json
└── package.json
```

## Docker Compose 设计

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: folklore
      POSTGRES_PASSWORD: folklore_dev
      POSTGRES_DB: folklore
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

  elasticsearch:
    image: elasticsearch:8.11.0
    environment:
      - discovery.type=single-node
      - xpack.security.enabled=false
      - "ES_JAVA_OPTS=-Xms512m -Xmx512m"
    ports:
      - "9200:9200"
    volumes:
      - es_data:/usr/share/elasticsearch/data

  minio:
    image: minio/minio
    environment:
      MINIO_ROOT_USER: minioadmin
      MINIO_ROOT_PASSWORD: minioadmin
    ports:
      - "9000:9000"
      - "9001:9001"
    volumes:
      - minio_data:/data
    command: server /data --console-address ":9001"

volumes:
  postgres_data:
  redis_data:
  es_data:
  minio_data:
```

## 环境变量设计

### 前端 (.env)

```env
VITE_API_BASE_URL=http://localhost:3000/api/v1
VITE_CDN_URL=http://localhost:9000
```

### 后端 (.env)

```env
# App
PORT=3000
NODE_ENV=development

# Database
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=folklore
DATABASE_PASSWORD=folklore_dev
DATABASE_NAME=folklore

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# ElasticSearch
ELASTICSEARCH_NODE=http://localhost:9200

# MinIO
MINIO_ENDPOINT=localhost
MINIO_PORT=9000
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin
MINIO_BUCKET=folklore-media

# JWT
JWT_SECRET=your-super-secret-key
JWT_EXPIRES_IN=7d
```

## 数据库初始化设计

### 迁移脚本顺序

1. `001_create_users_table.ts`
2. `002_create_regions_table.ts`
3. `003_create_solar_terms_table.ts`
4. `004_create_categories_table.ts`
5. `005_create_entries_table.ts`
6. `006_create_entry_revisions_table.ts`
7. `007_create_media_table.ts`
8. `008_create_votes_table.ts`
9. `009_create_favorites_table.ts`
10. `010_create_comments_table.ts`
11. `011_create_notifications_table.ts`
12. `012_create_reports_table.ts`
13. `013_create_system_tables.ts`

### 种子数据

1. `solar_terms.seed.ts` - 24节气
2. `categories.seed.ts` - 分类数据
3. `regions.seed.ts` - 行政区划（从国家统计局数据导入）
4. `admin.seed.ts` - 管理员账号

## 代码规范配置

### ESLint 配置

```javascript
// .eslintrc.cjs
module.exports = {
  root: true,
  env: { browser: true, es2020: true },
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:react-hooks/recommended',
    'prettier'
  ],
  ignorePatterns: ['dist', '.eslintrc.cjs'],
  parser: '@typescript-eslint/parser',
  plugins: ['react-refresh'],
  rules: {
    'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
    '@typescript-eslint/no-explicit-any': 'warn',
    '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }]
  }
};
```

### Prettier 配置

```json
{
  "semi": true,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "es5",
  "printWidth": 100
}
```

### Commitlint 配置

```javascript
// commitlint.config.js
module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [
      2,
      'always',
      ['feat', 'fix', 'docs', 'style', 'refactor', 'perf', 'test', 'chore', 'ci']
    ]
  }
};
```

## 参考文档

- #[[file:docs/技术架构设计.md]]
- #[[file:docs/数据库设计.md]]
- #[[file:docs/开发规范.md]]
