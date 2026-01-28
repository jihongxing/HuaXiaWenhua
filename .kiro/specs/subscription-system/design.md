# 订阅系统技术设计

## 系统架构

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend                              │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │ 订阅中心页面 │  │ 条目详情页  │  │ Header 订阅入口    │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                        Backend API                           │
│  ┌─────────────────────────────────────────────────────┐    │
│  │              SubscriptionModule                      │    │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  │    │
│  │  │ RssService  │  │ IcalService │  │ LunarService│  │    │
│  │  └─────────────┘  └─────────────┘  └─────────────┘  │    │
│  │  ┌─────────────────────────────────────────────────┐│    │
│  │  │           SubscriptionController                ││    │
│  │  │  GET /rss/*    GET /ical/*    GET /calendar/*   ││    │
│  │  └─────────────────────────────────────────────────┘│    │
│  └─────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                        Database                              │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────────┐    │
│  │ entries │  │ regions │  │solar_terms│ │ favorites  │    │
│  └─────────┘  └─────────┘  └─────────┘  └─────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

## API 设计

### RSS Endpoints

| 端点 | 描述 | 参数 |
|-----|------|------|
| `GET /api/v1/rss/latest` | 最新民俗 | limit (默认20) |
| `GET /api/v1/rss/hot` | 热门民俗 | limit (默认20) |
| `GET /api/v1/rss/region/:provinceId` | 按省份 | provinceId |
| `GET /api/v1/rss/region/:provinceId/:cityId` | 按城市 | provinceId, cityId |
| `GET /api/v1/rss/solar-term/:termId` | 按节气 | termId |
| `GET /api/v1/rss/category/:categoryId` | 按分类 | categoryId |

### iCal Endpoints

| 端点 | 描述 | 参数 |
|-----|------|------|
| `GET /api/v1/ical/region/:provinceId` | 省份日历 | provinceId, year |
| `GET /api/v1/ical/region/:provinceId/:cityId` | 城市日历 | provinceId, cityId, year |
| `GET /api/v1/ical/solar-term/:termId` | 节气日历 | termId, year |
| `GET /api/v1/ical/entry/:entryId` | 单个民俗 | entryId |
| `GET /api/v1/ical/favorites` | 收藏日历 | 需登录 |

## 数据模型

### RSS Feed 结构 (RSS 2.0)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>华夏民俗 - 浙江省民俗更新</title>
    <link>https://example.com/entries?provinceId=11</link>
    <description>浙江省最新民俗文化内容</description>
    <language>zh-CN</language>
    <lastBuildDate>Mon, 20 Jan 2025 08:00:00 GMT</lastBuildDate>
    <atom:link href="https://example.com/api/v1/rss/region/11" rel="self" type="application/rss+xml"/>
    
    <item>
      <title>走太平桥</title>
      <link>https://example.com/entry/123</link>
      <description>正月十五，全县人走太平桥，寓意来年平安顺遂...</description>
      <pubDate>Sun, 19 Jan 2025 10:00:00 GMT</pubDate>
      <guid isPermaLink="true">https://example.com/entry/123</guid>
      <category>祭祀仪式</category>
    </item>
  </channel>
</rss>
```

### iCal 事件结构 (RFC 5545)

```ics
BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//华夏民俗//Folk Calendar//CN
CALSCALE:GREGORIAN
METHOD:PUBLISH
X-WR-CALNAME:浙江省民俗日历
X-WR-TIMEZONE:Asia/Shanghai

BEGIN:VEVENT
UID:entry-123@folkculture.example.com
DTSTAMP:20250120T080000Z
DTSTART;VALUE=DATE:20250214
DTEND;VALUE=DATE:20250215
SUMMARY:走太平桥
DESCRIPTION:正月十五，全县人走太平桥，寓意来年平安顺遂。\n地点：浙江省杭州市临安区
LOCATION:浙江省杭州市临安区
URL:https://example.com/entry/123
CATEGORIES:祭祀仪式
RRULE:FREQ=YEARLY
END:VEVENT

END:VCALENDAR
```

## 核心服务设计

### RssService

```typescript
@Injectable()
export class RssService {
  // 生成 RSS XML
  generateRssFeed(options: RssFeedOptions): string;
  
  // 按地区获取条目
  getEntriesByRegion(provinceId: number, cityId?: number, limit?: number): Promise<Entry[]>;
  
  // 按节气获取条目
  getEntriesBySolarTerm(termId: number, limit?: number): Promise<Entry[]>;
  
  // 格式化为 RSS Item
  formatEntryToRssItem(entry: Entry, baseUrl: string): RssItem;
}
```

### IcalService

```typescript
@Injectable()
export class IcalService {
  // 生成 iCal 日历
  generateCalendar(events: CalendarEvent[], calendarName: string): string;
  
  // 将民俗条目转换为日历事件
  entryToCalendarEvent(entry: Entry, year: number): CalendarEvent;
  
  // 计算民俗的公历日期
  calculateGregorianDate(entry: Entry, year: number): Date;
  
  // 生成单个事件的 ics 文件
  generateSingleEvent(entry: Entry): string;
}
```

### LunarService

```typescript
@Injectable()
export class LunarService {
  // 农历转公历
  lunarToGregorian(lunarMonth: number, lunarDay: number, year: number): Date;
  
  // 获取某年某节气的公历日期
  getSolarTermDate(termName: string, year: number): Date;
  
  // 解析农历日期字符串 (如 "正月十五")
  parseLunarDateString(lunarDateStr: string): { month: number; day: number };
}
```

## 前端组件设计

### SubscriptionCenter 页面

```
┌─────────────────────────────────────────────────────────────┐
│  📡 订阅中心                                                │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  选择订阅类型：                                             │
│  ┌─────────────┐  ┌─────────────┐                          │
│  │ 📰 RSS 订阅 │  │ 📅 日历订阅 │                          │
│  └─────────────┘  └─────────────┘                          │
│                                                             │
│  选择订阅范围：                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ 地区: [省份下拉] [城市下拉]                          │   │
│  │ 节气: [节气选择]                                     │   │
│  │ 分类: [分类选择]                                     │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  您的订阅链接：                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ https://example.com/api/v1/rss/region/11        [复制]│   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  📖 使用说明                                                │
│  • RSS: 复制链接到 Feedly、Inoreader 等阅读器              │
│  • 日历: 复制链接到 Apple/Google/Outlook 日历订阅          │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### AddToCalendar 组件

在条目详情页使用的"添加到日历"按钮组件：

```typescript
interface AddToCalendarProps {
  entry: Entry;
}

// 功能：
// 1. 下载单个 .ics 文件
// 2. 显示订阅整个地区/节气的选项
```

## 缓存策略

| 端点类型 | 缓存时间 | 缓存 Key |
|---------|---------|----------|
| RSS latest | 5 分钟 | `rss:latest` |
| RSS hot | 10 分钟 | `rss:hot` |
| RSS region | 30 分钟 | `rss:region:{provinceId}:{cityId}` |
| RSS solar-term | 1 小时 | `rss:term:{termId}` |
| iCal region | 1 小时 | `ical:region:{provinceId}:{cityId}:{year}` |
| iCal entry | 24 小时 | `ical:entry:{entryId}` |

## 依赖库

### 后端
- `rss`: RSS 生成库
- `ical-generator`: iCal 生成库
- `lunar-javascript`: 农历转换库

### 前端
- 无额外依赖，使用原生 Clipboard API 复制链接

## 安全考虑

1. **公开接口**：RSS/iCal 接口为公开接口，无需认证
2. **收藏日历**：需要用户认证，使用 token 参数或 cookie
3. **速率限制**：对订阅接口添加速率限制，防止滥用
4. **内容过滤**：RSS/iCal 内容不包含敏感信息

## 国际化

- RSS/iCal 内容使用中文
- 订阅中心页面支持 5 种语言
- 日期格式根据用户语言设置调整
