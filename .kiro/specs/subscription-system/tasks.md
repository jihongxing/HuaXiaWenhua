# 订阅系统实现任务

## 任务概览

| 阶段 | 任务数 | 预估工时 | 状态 |
|-----|-------|---------|------|
| Phase 1: 后端基础 | 6 | 8h | ✅ 完成 |
| Phase 2: RSS 功能 | 4 | 4h | ✅ 完成 |
| Phase 3: iCal 功能 | 5 | 6h | ✅ 完成 |
| Phase 4: 前端界面 | 4 | 4h | ✅ 完成 |
| Phase 5: 测试优化 | 3 | 2h | 🔄 待测试 |
| **总计** | **22** | **24h** | |

---

## Phase 1: 后端基础设施

### Task 1.1: 创建 Subscription 模块结构
- [x] 创建 `backend/src/modules/subscription/` 目录
- [x] 创建 `subscription.module.ts`
- [x] 创建 `subscription.controller.ts`
- [x] 在 `app.module.ts` 中注册模块

### Task 1.2: 安装依赖库
- [x] 安装 `rss` 包用于 RSS 生成
- [x] 安装 `ical-generator` 包用于 iCal 生成
- [x] 安装 `lunar-javascript` 包用于农历转换
- [x] 更新 `package.json`

### Task 1.3: 创建 LunarService
- [x] 创建 `lunar.service.ts`
- [x] 实现 `lunarToGregorian()` 农历转公历
- [x] 实现 `getSolarTermDate()` 获取节气公历日期
- [x] 实现 `parseLunarDateString()` 解析农历日期字符串
- [ ] 添加单元测试

### Task 1.4: 创建 RssService
- [x] 创建 `rss.service.ts`
- [x] 实现 `generateRssFeed()` 生成 RSS XML
- [x] 实现 `formatEntryToRssItem()` 格式化条目
- [x] 实现辅助方法获取条目数据

### Task 1.5: 创建 IcalService
- [x] 创建 `ical.service.ts`
- [x] 实现 `generateCalendar()` 生成 iCal 日历
- [x] 实现 `entryToCalendarEvent()` 转换条目为事件
- [x] 实现 `calculateGregorianDate()` 计算公历日期
- [x] 实现 `generateSingleEvent()` 生成单个事件

### Task 1.6: 配置缓存
- [x] 为订阅接口配置缓存拦截器（通过 HTTP Cache-Control 头）
- [x] 设置不同端点的缓存时间
- [ ] 测试缓存生效

---

## Phase 2: RSS 功能实现

### Task 2.1: 实现 RSS 控制器端点
- [x] `GET /api/v1/rss/latest` - 最新民俗
- [x] `GET /api/v1/rss/hot` - 热门民俗
- [x] `GET /api/v1/rss/region/:provinceId` - 按省份
- [x] `GET /api/v1/rss/region/:provinceId/:cityId` - 按城市
- [x] `GET /api/v1/rss/solar-term/:termId` - 按节气
- [x] `GET /api/v1/rss/category/:categoryId` - 按分类

### Task 2.2: RSS 响应格式处理
- [x] 设置 Content-Type 为 `application/rss+xml`
- [x] 添加正确的 XML 声明
- [x] 添加 Atom 自引用链接
- [ ] 测试 RSS 验证器兼容性

### Task 2.3: RSS 内容优化
- [x] 条目摘要截断处理
- [x] HTML 内容转纯文本
- [x] 图片链接处理
- [x] 分类标签添加

### Task 2.4: RSS 接口测试
- [ ] 使用 Feedly 测试订阅
- [ ] 使用 Inoreader 测试订阅
- [ ] 验证 RSS 2.0 标准兼容性

---

## Phase 3: iCal 功能实现

### Task 3.1: 实现 iCal 控制器端点
- [x] `GET /api/v1/ical/region/:provinceId` - 省份日历
- [x] `GET /api/v1/ical/region/:provinceId/:cityId` - 城市日历
- [x] `GET /api/v1/ical/solar-term/:termId` - 节气日历
- [x] `GET /api/v1/ical/entry/:entryId` - 单个民俗
- [x] `GET /api/v1/ical/favorites` - 收藏日历（需认证）

### Task 3.2: 日期计算逻辑
- [x] 实现农历日期转换（正月十五 → 2025-02-12）
- [x] 实现节气日期计算（立春 → 2025-02-03）
- [x] 处理日期范围类型（持续多天的活动）
- [x] 处理不确定日期（仅有节气无具体日期）

### Task 3.3: iCal 事件属性
- [x] 设置事件 UID（唯一标识）
- [x] 设置 RRULE（年度重复）
- [x] 设置 LOCATION（地点）
- [x] 设置 DESCRIPTION（描述）
- [x] 设置 URL（链接回条目）
- [x] 设置 CATEGORIES（分类）

### Task 3.4: iCal 响应格式处理
- [x] 设置 Content-Type 为 `text/calendar`
- [x] 设置 Content-Disposition 为下载
- [x] 处理中文编码
- [x] 设置时区为 Asia/Shanghai

### Task 3.5: iCal 接口测试
- [ ] 使用 Apple Calendar 测试订阅
- [ ] 使用 Google Calendar 测试订阅
- [ ] 使用 Outlook 测试订阅
- [ ] 验证 RFC 5545 标准兼容性

---

## Phase 4: 前端界面

### Task 4.1: 创建订阅中心页面
- [x] 创建 `frontend/src/pages/SubscriptionCenter.tsx`
- [x] 实现订阅类型选择（RSS/iCal）
- [x] 实现筛选条件选择（地区/节气/分类）
- [x] 实现订阅链接生成和显示
- [x] 实现一键复制功能
- [x] 添加使用说明

### Task 4.2: 添加路由和导航
- [x] 在 `router.tsx` 添加 `/subscribe` 路由
- [x] 在 Header 添加订阅入口
- [ ] 在 Footer 添加订阅链接

### Task 4.3: 创建 AddToCalendar 组件
- [x] 创建 `frontend/src/components/entry/AddToCalendar.tsx`
- [x] 实现下载单个 .ics 文件功能
- [x] 实现订阅地区/节气的快捷入口
- [x] 在 EntryDetail 页面集成

### Task 4.4: 国际化支持
- [x] 添加订阅相关翻译 key 到 5 种语言
- [x] 订阅中心页面使用 i18n

---

## Phase 5: 测试与优化

### Task 5.1: 接口测试
- [ ] 编写 RSS 接口单元测试
- [ ] 编写 iCal 接口单元测试
- [ ] 编写 LunarService 单元测试
- [ ] 测试边界情况（无数据、大量数据）

### Task 5.2: 性能优化
- [ ] 验证缓存生效
- [ ] 优化数据库查询
- [ ] 测试响应时间 < 500ms

### Task 5.3: 文档更新
- [ ] 更新 API 文档
- [ ] 添加订阅功能使用说明
- [ ] 更新 README

---

## 验收检查清单

### RSS 功能
- [ ] RSS 链接可在 Feedly 中正常订阅
- [ ] RSS 内容包含标题、摘要、链接、日期
- [ ] RSS 格式通过 W3C Feed Validation

### iCal 功能
- [ ] iCal 链接可在 Apple Calendar 中订阅
- [ ] iCal 链接可在 Google Calendar 中订阅
- [ ] 日历事件显示正确的日期和时间
- [ ] 农历日期正确转换为公历
- [ ] 事件每年重复

### 前端界面
- [x] 订阅中心页面可正常访问
- [x] 订阅链接可一键复制
- [x] 条目详情页可添加到日历
- [x] 支持 5 种语言

### 性能
- [ ] 接口响应时间 < 500ms
- [ ] 缓存正常工作
