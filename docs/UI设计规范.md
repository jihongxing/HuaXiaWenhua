# UI设计规范

> 支持明暗主题、文字大小调整、多语言国际化

## 一、设计原则

### 1.1 核心原则

1. **文化传承感** - 设计融入中国传统文化元素，体现民俗文化底蕴
2. **清晰易读** - 信息层次分明，内容优先，减少视觉干扰
3. **包容性设计** - 支持多主题、多字号、多语言，照顾不同用户需求
4. **响应式适配** - 完美适配桌面、平板、手机等多种设备

### 1.2 设计语言

- 整体风格：现代简约 + 传统文化元素点缀
- 视觉基调：温暖、质朴、有文化厚重感
- 交互风格：流畅自然、反馈及时

---

## 二、色彩系统

### 2.1 品牌色

```css
/* 主色 - 中国红（传统文化象征） */
--brand-primary: #C41E3A;      /* 主色 */
--brand-primary-light: #E85A71; /* 浅色 */
--brand-primary-dark: #9A1829;  /* 深色 */

/* 辅助色 - 琉璃黄（节庆喜庆） */
--brand-secondary: #D4A017;
--brand-secondary-light: #F0C75E;
--brand-secondary-dark: #A67C00;

/* 点缀色 - 青瓷绿（传统雅致） */
--brand-accent: #2E8B57;
--brand-accent-light: #5CB85C;
--brand-accent-dark: #1E5631;
```

### 2.2 明亮主题 (Light Theme)

```css
:root[data-theme="light"] {
  /* 背景色 */
  --bg-primary: #FFFFFF;
  --bg-secondary: #F5F5F5;
  --bg-tertiary: #EBEBEB;
  --bg-elevated: #FFFFFF;
  
  /* 文字色 */
  --text-primary: #1A1A1A;
  --text-secondary: #666666;
  --text-tertiary: #999999;
  --text-disabled: #CCCCCC;
  --text-inverse: #FFFFFF;
  
  /* 边框色 */
  --border-primary: #E0E0E0;
  --border-secondary: #F0F0F0;
  --border-focus: var(--brand-primary);
  
  /* 功能色 */
  --color-success: #52C41A;
  --color-warning: #FAAD14;
  --color-error: #FF4D4F;
  --color-info: #1890FF;
  
  /* 投票色 */
  --color-upvote: #52C41A;
  --color-downvote: #FF4D4F;
  
  /* 热度色 */
  --color-heat-high: #FF4D4F;
  --color-heat-medium: #FAAD14;
  --color-heat-low: #1890FF;
  
  /* 阴影 */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.07);
  --shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.1);
  
  /* 遮罩 */
  --overlay-bg: rgba(0, 0, 0, 0.45);
}
```

### 2.3 暗黑主题 (Dark Theme)

```css
:root[data-theme="dark"] {
  /* 背景色 */
  --bg-primary: #141414;
  --bg-secondary: #1F1F1F;
  --bg-tertiary: #2A2A2A;
  --bg-elevated: #262626;
  
  /* 文字色 */
  --text-primary: #F5F5F5;
  --text-secondary: #A6A6A6;
  --text-tertiary: #737373;
  --text-disabled: #4D4D4D;
  --text-inverse: #141414;
  
  /* 边框色 */
  --border-primary: #3D3D3D;
  --border-secondary: #2A2A2A;
  --border-focus: var(--brand-primary-light);
  
  /* 功能色（暗色模式下适当提亮） */
  --color-success: #73D13D;
  --color-warning: #FFC53D;
  --color-error: #FF7875;
  --color-info: #40A9FF;
  
  /* 投票色 */
  --color-upvote: #73D13D;
  --color-downvote: #FF7875;
  
  /* 热度色 */
  --color-heat-high: #FF7875;
  --color-heat-medium: #FFC53D;
  --color-heat-low: #40A9FF;
  
  /* 阴影 */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.2);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.3);
  --shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.4);
  
  /* 遮罩 */
  --overlay-bg: rgba(0, 0, 0, 0.65);
}
```

### 2.4 节气主题色（可选扩展）

```css
/* 春季节气 */
--solar-spring: #73D13D;  /* 立春、雨水、惊蛰、春分、清明、谷雨 */

/* 夏季节气 */
--solar-summer: #FF7A45;  /* 立夏、小满、芒种、夏至、小暑、大暑 */

/* 秋季节气 */
--solar-autumn: #FFC53D;  /* 立秋、处暑、白露、秋分、寒露、霜降 */

/* 冬季节气 */
--solar-winter: #40A9FF;  /* 立冬、小雪、大雪、冬至、小寒、大寒 */
```

---

## 三、字体系统

### 3.1 字体家族

```css
:root {
  /* 主字体 - 优先使用系统字体 */
  --font-family-base: 
    -apple-system, 
    BlinkMacSystemFont, 
    "Segoe UI", 
    Roboto, 
    "Helvetica Neue", 
    Arial,
    "Noto Sans SC",      /* 中文 */
    "Noto Sans Devanagari", /* 印地语 */
    "PingFang SC", 
    "Microsoft YaHei", 
    sans-serif;
  
  /* 标题字体 - 可选用更有文化感的字体 */
  --font-family-heading: 
    "Noto Serif SC",     /* 中文衬线 */
    "Noto Serif Devanagari", /* 印地语衬线 */
    Georgia, 
    serif;
  
  /* 等宽字体 - 代码/数字 */
  --font-family-mono: 
    "SF Mono", 
    Consolas, 
    "Liberation Mono", 
    Menlo, 
    monospace;
}
```

### 3.2 字号系统（支持缩放）

```css
:root {
  /* 基准字号 */
  --font-size-base: 16px;
  
  /* 字号比例 */
  --font-size-xs: 0.75rem;   /* 12px */
  --font-size-sm: 0.875rem;  /* 14px */
  --font-size-md: 1rem;      /* 16px */
  --font-size-lg: 1.125rem;  /* 18px */
  --font-size-xl: 1.25rem;   /* 20px */
  --font-size-2xl: 1.5rem;   /* 24px */
  --font-size-3xl: 1.875rem; /* 30px */
  --font-size-4xl: 2.25rem;  /* 36px */
}

/* 字号调整 - 小 */
:root[data-font-size="small"] {
  --font-size-base: 14px;
}

/* 字号调整 - 中（默认） */
:root[data-font-size="medium"] {
  --font-size-base: 16px;
}

/* 字号调整 - 大 */
:root[data-font-size="large"] {
  --font-size-base: 18px;
}

/* 字号调整 - 特大 */
:root[data-font-size="xlarge"] {
  --font-size-base: 20px;
}
```

### 3.3 行高与字重

```css
:root {
  /* 行高 */
  --line-height-tight: 1.25;
  --line-height-normal: 1.5;
  --line-height-relaxed: 1.75;
  --line-height-loose: 2;
  
  /* 字重 */
  --font-weight-normal: 400;
  --font-weight-medium: 500;
  --font-weight-semibold: 600;
  --font-weight-bold: 700;
}
```

### 3.4 文字样式预设

```css
/* 页面标题 */
.text-page-title {
  font-family: var(--font-family-heading);
  font-size: var(--font-size-3xl);
  font-weight: var(--font-weight-bold);
  line-height: var(--line-height-tight);
  color: var(--text-primary);
}

/* 区块标题 */
.text-section-title {
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-semibold);
  line-height: var(--line-height-tight);
  color: var(--text-primary);
}

/* 卡片标题 */
.text-card-title {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-medium);
  line-height: var(--line-height-normal);
  color: var(--text-primary);
}

/* 正文 */
.text-body {
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-normal);
  line-height: var(--line-height-relaxed);
  color: var(--text-primary);
}

/* 辅助文字 */
.text-caption {
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-normal);
  line-height: var(--line-height-normal);
  color: var(--text-secondary);
}

/* 标签文字 */
.text-label {
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-medium);
  line-height: var(--line-height-normal);
  color: var(--text-tertiary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}
```


---

## 四、间距系统

### 4.1 间距比例

```css
:root {
  --spacing-0: 0;
  --spacing-1: 0.25rem;  /* 4px */
  --spacing-2: 0.5rem;   /* 8px */
  --spacing-3: 0.75rem;  /* 12px */
  --spacing-4: 1rem;     /* 16px */
  --spacing-5: 1.25rem;  /* 20px */
  --spacing-6: 1.5rem;   /* 24px */
  --spacing-8: 2rem;     /* 32px */
  --spacing-10: 2.5rem;  /* 40px */
  --spacing-12: 3rem;    /* 48px */
  --spacing-16: 4rem;    /* 64px */
  --spacing-20: 5rem;    /* 80px */
}
```

### 4.2 圆角

```css
:root {
  --radius-none: 0;
  --radius-sm: 0.25rem;   /* 4px */
  --radius-md: 0.5rem;    /* 8px */
  --radius-lg: 0.75rem;   /* 12px */
  --radius-xl: 1rem;      /* 16px */
  --radius-2xl: 1.5rem;   /* 24px */
  --radius-full: 9999px;  /* 圆形 */
}
```

---

## 五、组件规范

### 5.1 按钮 (Button)

```css
/* 按钮基础样式 */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-2);
  padding: var(--spacing-2) var(--spacing-4);
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-medium);
  line-height: var(--line-height-normal);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all 0.2s ease;
}

/* 主要按钮 */
.btn-primary {
  background: var(--brand-primary);
  color: var(--text-inverse);
  border: none;
}
.btn-primary:hover {
  background: var(--brand-primary-dark);
}

/* 次要按钮 */
.btn-secondary {
  background: transparent;
  color: var(--brand-primary);
  border: 1px solid var(--brand-primary);
}
.btn-secondary:hover {
  background: var(--brand-primary);
  color: var(--text-inverse);
}

/* 文字按钮 */
.btn-text {
  background: transparent;
  color: var(--brand-primary);
  border: none;
  padding: var(--spacing-1) var(--spacing-2);
}
.btn-text:hover {
  background: rgba(196, 30, 58, 0.1);
}

/* 按钮尺寸 */
.btn-sm { padding: var(--spacing-1) var(--spacing-3); font-size: var(--font-size-sm); }
.btn-lg { padding: var(--spacing-3) var(--spacing-6); font-size: var(--font-size-lg); }

/* 禁用状态 */
.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
```

### 5.2 输入框 (Input)

```css
.input {
  width: 100%;
  padding: var(--spacing-2) var(--spacing-3);
  font-size: var(--font-size-md);
  line-height: var(--line-height-normal);
  color: var(--text-primary);
  background: var(--bg-primary);
  border: 1px solid var(--border-primary);
  border-radius: var(--radius-md);
  transition: border-color 0.2s, box-shadow 0.2s;
}

.input:focus {
  outline: none;
  border-color: var(--brand-primary);
  box-shadow: 0 0 0 3px rgba(196, 30, 58, 0.1);
}

.input::placeholder {
  color: var(--text-tertiary);
}

.input:disabled {
  background: var(--bg-secondary);
  color: var(--text-disabled);
  cursor: not-allowed;
}

/* 错误状态 */
.input-error {
  border-color: var(--color-error);
}
.input-error:focus {
  box-shadow: 0 0 0 3px rgba(255, 77, 79, 0.1);
}
```

### 5.3 卡片 (Card)

```css
.card {
  background: var(--bg-elevated);
  border: 1px solid var(--border-secondary);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
  transition: box-shadow 0.2s, transform 0.2s;
}

.card:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}

.card-header {
  padding: var(--spacing-4);
  border-bottom: 1px solid var(--border-secondary);
}

.card-body {
  padding: var(--spacing-4);
}

.card-footer {
  padding: var(--spacing-3) var(--spacing-4);
  background: var(--bg-secondary);
  border-top: 1px solid var(--border-secondary);
}
```

### 5.4 条目卡片 (Entry Card)

```css
.entry-card {
  display: flex;
  flex-direction: column;
  background: var(--bg-elevated);
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  transition: all 0.2s;
}

.entry-card:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-4px);
}

.entry-card__image {
  aspect-ratio: 16 / 9;
  object-fit: cover;
  width: 100%;
}

.entry-card__content {
  padding: var(--spacing-4);
  flex: 1;
  display: flex;
  flex-direction: column;
}

.entry-card__title {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--text-primary);
  margin-bottom: var(--spacing-2);
  /* 两行截断 */
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.entry-card__meta {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-2);
  margin-bottom: var(--spacing-3);
}

.entry-card__tag {
  display: inline-flex;
  align-items: center;
  padding: var(--spacing-1) var(--spacing-2);
  font-size: var(--font-size-xs);
  color: var(--text-secondary);
  background: var(--bg-secondary);
  border-radius: var(--radius-sm);
}

.entry-card__stats {
  display: flex;
  align-items: center;
  gap: var(--spacing-4);
  margin-top: auto;
  padding-top: var(--spacing-3);
  border-top: 1px solid var(--border-secondary);
  font-size: var(--font-size-sm);
  color: var(--text-tertiary);
}

.entry-card__approval {
  display: flex;
  align-items: center;
  gap: var(--spacing-1);
  color: var(--color-success);
  font-weight: var(--font-weight-medium);
}

.entry-card__heat {
  display: flex;
  align-items: center;
  gap: var(--spacing-1);
  color: var(--color-heat-high);
}
```

### 5.5 标签 (Tag)

```css
.tag {
  display: inline-flex;
  align-items: center;
  padding: var(--spacing-1) var(--spacing-2);
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-medium);
  border-radius: var(--radius-sm);
  white-space: nowrap;
}

/* 节气标签 */
.tag-solar-term {
  background: rgba(46, 139, 87, 0.1);
  color: var(--brand-accent);
}

/* 地域标签 */
.tag-region {
  background: rgba(24, 144, 255, 0.1);
  color: var(--color-info);
}

/* 分类标签 */
.tag-category {
  background: rgba(196, 30, 58, 0.1);
  color: var(--brand-primary);
}

/* 状态标签 */
.tag-status-active {
  background: rgba(82, 196, 26, 0.1);
  color: var(--color-success);
}

.tag-status-endangered {
  background: rgba(255, 77, 79, 0.1);
  color: var(--color-error);
}
```

### 5.6 投票按钮 (Vote Button)

```css
.vote-btn {
  display: inline-flex;
  align-items: center;
  gap: var(--spacing-1);
  padding: var(--spacing-2) var(--spacing-3);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all 0.2s;
}

/* 有用按钮 */
.vote-btn-up {
  color: var(--text-secondary);
  background: var(--bg-secondary);
  border: 1px solid var(--border-primary);
}

.vote-btn-up:hover {
  color: var(--color-upvote);
  border-color: var(--color-upvote);
  background: rgba(82, 196, 26, 0.1);
}

.vote-btn-up.active {
  color: white;
  background: var(--color-upvote);
  border-color: var(--color-upvote);
}

/* 无用按钮 */
.vote-btn-down {
  color: var(--text-secondary);
  background: var(--bg-secondary);
  border: 1px solid var(--border-primary);
}

.vote-btn-down:hover {
  color: var(--color-downvote);
  border-color: var(--color-downvote);
  background: rgba(255, 77, 79, 0.1);
}

.vote-btn-down.active {
  color: white;
  background: var(--color-downvote);
  border-color: var(--color-downvote);
}
```


---

## 六、布局系统

### 6.1 响应式断点

```css
:root {
  --breakpoint-sm: 640px;   /* 手机横屏 */
  --breakpoint-md: 768px;   /* 平板竖屏 */
  --breakpoint-lg: 1024px;  /* 平板横屏/小笔记本 */
  --breakpoint-xl: 1280px;  /* 桌面 */
  --breakpoint-2xl: 1536px; /* 大屏桌面 */
}

/* 媒体查询 */
@media (min-width: 640px) { /* sm */ }
@media (min-width: 768px) { /* md */ }
@media (min-width: 1024px) { /* lg */ }
@media (min-width: 1280px) { /* xl */ }
@media (min-width: 1536px) { /* 2xl */ }
```

### 6.2 容器

```css
.container {
  width: 100%;
  margin: 0 auto;
  padding: 0 var(--spacing-4);
}

@media (min-width: 640px) {
  .container { max-width: 640px; }
}
@media (min-width: 768px) {
  .container { max-width: 768px; }
}
@media (min-width: 1024px) {
  .container { max-width: 1024px; }
}
@media (min-width: 1280px) {
  .container { max-width: 1200px; }
}
```

### 6.3 栅格系统

```css
.grid {
  display: grid;
  gap: var(--spacing-4);
}

/* 条目列表栅格 */
.grid-entries {
  grid-template-columns: 1fr;
}

@media (min-width: 640px) {
  .grid-entries { grid-template-columns: repeat(2, 1fr); }
}

@media (min-width: 1024px) {
  .grid-entries { grid-template-columns: repeat(3, 1fr); }
}

@media (min-width: 1280px) {
  .grid-entries { grid-template-columns: repeat(4, 1fr); }
}
```

### 6.4 页面布局

```css
/* 主布局 */
.layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.layout__header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: var(--bg-primary);
  border-bottom: 1px solid var(--border-secondary);
}

.layout__main {
  flex: 1;
  padding: var(--spacing-6) 0;
}

.layout__footer {
  background: var(--bg-secondary);
  border-top: 1px solid var(--border-secondary);
  padding: var(--spacing-8) 0;
}

/* 带侧边栏布局 */
.layout-with-sidebar {
  display: grid;
  gap: var(--spacing-6);
}

@media (min-width: 1024px) {
  .layout-with-sidebar {
    grid-template-columns: 1fr 300px;
  }
}
```

---

## 七、国际化 (i18n)

### 7.1 支持语言

| 语言 | 代码 | 方向 | 字体 |
|-----|------|------|------|
| 简体中文 | zh-CN | LTR | Noto Sans SC |
| English | en | LTR | System Default |
| हिन्दी (印地语) | hi | LTR | Noto Sans Devanagari |
| Español (西班牙语) | es | LTR | System Default |
| Français (法语) | fr | LTR | System Default |

### 7.2 语言切换实现

```typescript
// i18n配置 (使用 react-i18next)
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  'zh-CN': {
    translation: {
      // 通用
      'common.search': '搜索',
      'common.login': '登录',
      'common.register': '注册',
      'common.submit': '提交',
      'common.cancel': '取消',
      'common.save': '保存',
      'common.delete': '删除',
      'common.edit': '编辑',
      'common.loading': '加载中...',
      'common.noData': '暂无数据',
      
      // 导航
      'nav.home': '首页',
      'nav.explore': '探索',
      'nav.map': '地图',
      'nav.calendar': '节气日历',
      'nav.contribute': '投稿',
      
      // 条目
      'entry.solarTerm': '节气',
      'entry.region': '地域',
      'entry.category': '分类',
      'entry.heritageStatus': '传承状态',
      'entry.upvote': '有用',
      'entry.downvote': '无用',
      'entry.approvalRate': '认可度',
      'entry.heatScore': '热度',
      'entry.views': '浏览',
      'entry.favorites': '收藏',
      
      // 节气
      'solarTerm.lichun': '立春',
      'solarTerm.yushui': '雨水',
      // ... 其他节气
      
      // 分类
      'category.ritual': '祭祀仪式',
      'category.festival': '岁时节庆',
      'category.lifeRitual': '人生礼仪',
      'category.production': '生产习俗',
      'category.food': '饮食习俗',
      'category.folkArt': '民间艺术',
      'category.belief': '民间信仰',
      
      // 传承状态
      'heritageStatus.active': '活跃传承',
      'heritageStatus.endangered': '濒危',
      'heritageStatus.extinct': '已消失',
      'heritageStatus.reviving': '复兴中',
    }
  },
  'en': {
    translation: {
      'common.search': 'Search',
      'common.login': 'Login',
      'common.register': 'Register',
      'common.submit': 'Submit',
      'common.cancel': 'Cancel',
      'common.save': 'Save',
      'common.delete': 'Delete',
      'common.edit': 'Edit',
      'common.loading': 'Loading...',
      'common.noData': 'No data',
      
      'nav.home': 'Home',
      'nav.explore': 'Explore',
      'nav.map': 'Map',
      'nav.calendar': 'Solar Terms',
      'nav.contribute': 'Contribute',
      
      'entry.solarTerm': 'Solar Term',
      'entry.region': 'Region',
      'entry.category': 'Category',
      'entry.heritageStatus': 'Heritage Status',
      'entry.upvote': 'Useful',
      'entry.downvote': 'Not Useful',
      'entry.approvalRate': 'Approval',
      'entry.heatScore': 'Heat',
      'entry.views': 'Views',
      'entry.favorites': 'Favorites',
      
      'solarTerm.lichun': 'Start of Spring',
      'solarTerm.yushui': 'Rain Water',
      
      'category.ritual': 'Ritual Ceremonies',
      'category.festival': 'Seasonal Festivals',
      'category.lifeRitual': 'Life Rituals',
      'category.production': 'Production Customs',
      'category.food': 'Food Customs',
      'category.folkArt': 'Folk Arts',
      'category.belief': 'Folk Beliefs',
      
      'heritageStatus.active': 'Active',
      'heritageStatus.endangered': 'Endangered',
      'heritageStatus.extinct': 'Extinct',
      'heritageStatus.reviving': 'Reviving',
    }
  },
  'hi': {
    translation: {
      'common.search': 'खोजें',
      'common.login': 'लॉग इन',
      'common.register': 'पंजीकरण',
      'common.submit': 'जमा करें',
      'common.cancel': 'रद्द करें',
      'common.save': 'सहेजें',
      'common.delete': 'हटाएं',
      'common.edit': 'संपादित करें',
      'common.loading': 'लोड हो रहा है...',
      'common.noData': 'कोई डेटा नहीं',
      
      'nav.home': 'होम',
      'nav.explore': 'खोजें',
      'nav.map': 'नक्शा',
      'nav.calendar': 'सौर पर्व',
      'nav.contribute': 'योगदान',
      
      'entry.solarTerm': 'सौर पर्व',
      'entry.region': 'क्षेत्र',
      'entry.category': 'श्रेणी',
      'entry.upvote': 'उपयोगी',
      'entry.downvote': 'उपयोगी नहीं',
    }
  },
  'es': {
    translation: {
      'common.search': 'Buscar',
      'common.login': 'Iniciar sesión',
      'common.register': 'Registrarse',
      'common.submit': 'Enviar',
      'common.cancel': 'Cancelar',
      'common.save': 'Guardar',
      'common.delete': 'Eliminar',
      'common.edit': 'Editar',
      'common.loading': 'Cargando...',
      'common.noData': 'Sin datos',
      
      'nav.home': 'Inicio',
      'nav.explore': 'Explorar',
      'nav.map': 'Mapa',
      'nav.calendar': 'Calendario Solar',
      'nav.contribute': 'Contribuir',
      
      'entry.solarTerm': 'Término Solar',
      'entry.region': 'Región',
      'entry.category': 'Categoría',
      'entry.upvote': 'Útil',
      'entry.downvote': 'No útil',
    }
  },
  'fr': {
    translation: {
      'common.search': 'Rechercher',
      'common.login': 'Connexion',
      'common.register': "S'inscrire",
      'common.submit': 'Soumettre',
      'common.cancel': 'Annuler',
      'common.save': 'Enregistrer',
      'common.delete': 'Supprimer',
      'common.edit': 'Modifier',
      'common.loading': 'Chargement...',
      'common.noData': 'Aucune donnée',
      
      'nav.home': 'Accueil',
      'nav.explore': 'Explorer',
      'nav.map': 'Carte',
      'nav.calendar': 'Calendrier Solaire',
      'nav.contribute': 'Contribuer',
      
      'entry.solarTerm': 'Terme Solaire',
      'entry.region': 'Région',
      'entry.category': 'Catégorie',
      'entry.upvote': 'Utile',
      'entry.downvote': 'Pas utile',
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'zh-CN',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
```

### 7.3 语言相关样式

```css
/* 印地语特殊处理 */
:root[data-lang="hi"] {
  --font-family-base: "Noto Sans Devanagari", -apple-system, sans-serif;
  --font-family-heading: "Noto Serif Devanagari", Georgia, serif;
}

/* 中文特殊处理 */
:root[data-lang="zh-CN"] {
  --font-family-base: "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif;
  --font-family-heading: "Noto Serif SC", "STSong", serif;
}

/* 不同语言的行高调整 */
:root[data-lang="hi"] {
  --line-height-normal: 1.6;
  --line-height-relaxed: 1.8;
}
```


---

## 八、主题与偏好设置

### 8.1 设置面板组件

```tsx
// SettingsPanel.tsx
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/hooks/useTheme';
import { useFontSize } from '@/hooks/useFontSize';

const languages = [
  { code: 'zh-CN', name: '简体中文', nativeName: '简体中文' },
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'es', name: 'Spanish', nativeName: 'Español' },
  { code: 'fr', name: 'French', nativeName: 'Français' },
];

const fontSizes = [
  { value: 'small', label: 'settings.fontSize.small' },
  { value: 'medium', label: 'settings.fontSize.medium' },
  { value: 'large', label: 'settings.fontSize.large' },
  { value: 'xlarge', label: 'settings.fontSize.xlarge' },
];

export const SettingsPanel: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { theme, setTheme } = useTheme();
  const { fontSize, setFontSize } = useFontSize();

  return (
    <div className="settings-panel">
      {/* 主题设置 */}
      <div className="settings-section">
        <h3 className="settings-title">{t('settings.theme')}</h3>
        <div className="settings-options">
          <button
            className={`theme-option ${theme === 'light' ? 'active' : ''}`}
            onClick={() => setTheme('light')}
          >
            <SunIcon />
            <span>{t('settings.theme.light')}</span>
          </button>
          <button
            className={`theme-option ${theme === 'dark' ? 'active' : ''}`}
            onClick={() => setTheme('dark')}
          >
            <MoonIcon />
            <span>{t('settings.theme.dark')}</span>
          </button>
          <button
            className={`theme-option ${theme === 'system' ? 'active' : ''}`}
            onClick={() => setTheme('system')}
          >
            <ComputerIcon />
            <span>{t('settings.theme.system')}</span>
          </button>
        </div>
      </div>

      {/* 字号设置 */}
      <div className="settings-section">
        <h3 className="settings-title">{t('settings.fontSize')}</h3>
        <div className="font-size-slider">
          {fontSizes.map((size) => (
            <button
              key={size.value}
              className={`font-size-option ${fontSize === size.value ? 'active' : ''}`}
              onClick={() => setFontSize(size.value)}
            >
              <span style={{ fontSize: getFontSizePreview(size.value) }}>
                {t(size.label)}
              </span>
            </button>
          ))}
        </div>
        <div className="font-size-preview">
          <p>{t('settings.fontSize.preview')}</p>
        </div>
      </div>

      {/* 语言设置 */}
      <div className="settings-section">
        <h3 className="settings-title">{t('settings.language')}</h3>
        <div className="language-list">
          {languages.map((lang) => (
            <button
              key={lang.code}
              className={`language-option ${i18n.language === lang.code ? 'active' : ''}`}
              onClick={() => i18n.changeLanguage(lang.code)}
            >
              <span className="language-native">{lang.nativeName}</span>
              {lang.code !== 'zh-CN' && lang.code !== 'en' && (
                <span className="language-english">({lang.name})</span>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
```

### 8.2 主题Hook

```typescript
// hooks/useTheme.ts
import { useState, useEffect } from 'react';

type Theme = 'light' | 'dark' | 'system';

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(() => {
    const saved = localStorage.getItem('theme');
    return (saved as Theme) || 'system';
  });

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    localStorage.setItem('theme', newTheme);
  };

  useEffect(() => {
    const root = document.documentElement;
    
    const applyTheme = (resolvedTheme: 'light' | 'dark') => {
      root.setAttribute('data-theme', resolvedTheme);
    };

    if (theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      applyTheme(mediaQuery.matches ? 'dark' : 'light');
      
      const handler = (e: MediaQueryListEvent) => {
        applyTheme(e.matches ? 'dark' : 'light');
      };
      mediaQuery.addEventListener('change', handler);
      return () => mediaQuery.removeEventListener('change', handler);
    } else {
      applyTheme(theme);
    }
  }, [theme]);

  return { theme, setTheme };
}
```

### 8.3 字号Hook

```typescript
// hooks/useFontSize.ts
import { useState, useEffect } from 'react';

type FontSize = 'small' | 'medium' | 'large' | 'xlarge';

export function useFontSize() {
  const [fontSize, setFontSizeState] = useState<FontSize>(() => {
    const saved = localStorage.getItem('fontSize');
    return (saved as FontSize) || 'medium';
  });

  const setFontSize = (newSize: FontSize) => {
    setFontSizeState(newSize);
    localStorage.setItem('fontSize', newSize);
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-font-size', fontSize);
  }, [fontSize]);

  return { fontSize, setFontSize };
}
```

---

## 九、图标系统

### 9.1 图标库选择

推荐使用 **Lucide Icons** 或 **Ant Design Icons**

```bash
npm install lucide-react
# 或
npm install @ant-design/icons
```

### 9.2 自定义图标

```tsx
// 节气图标示例
export const SolarTermIcon: React.FC<{ term: string; size?: number }> = ({ 
  term, 
  size = 24 
}) => {
  const icons: Record<string, string> = {
    '立春': '🌱',
    '雨水': '🌧️',
    '惊蛰': '⚡',
    '春分': '🌸',
    '清明': '🍃',
    '谷雨': '🌾',
    '立夏': '☀️',
    '小满': '🌻',
    '芒种': '🌿',
    '夏至': '🔥',
    '小暑': '🌡️',
    '大暑': '🥵',
    '立秋': '🍂',
    '处暑': '🌅',
    '白露': '💧',
    '秋分': '🍁',
    '寒露': '🥶',
    '霜降': '❄️',
    '立冬': '🌨️',
    '小雪': '🌨️',
    '大雪': '☃️',
    '冬至': '🧊',
    '小寒': '🥶',
    '大寒': '❄️',
  };

  return (
    <span style={{ fontSize: size }} role="img" aria-label={term}>
      {icons[term] || '📅'}
    </span>
  );
};
```

---

## 十、动画与过渡

### 10.1 过渡时间

```css
:root {
  --transition-fast: 150ms;
  --transition-normal: 200ms;
  --transition-slow: 300ms;
  --transition-slower: 500ms;
  
  --ease-default: cubic-bezier(0.4, 0, 0.2, 1);
  --ease-in: cubic-bezier(0.4, 0, 1, 1);
  --ease-out: cubic-bezier(0, 0, 0.2, 1);
  --ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
}
```

### 10.2 常用动画

```css
/* 淡入 */
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

/* 向上滑入 */
@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 缩放弹入 */
@keyframes scaleIn {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

/* 骨架屏闪烁 */
@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}

.skeleton {
  background: linear-gradient(
    90deg,
    var(--bg-secondary) 25%,
    var(--bg-tertiary) 50%,
    var(--bg-secondary) 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}
```

### 10.3 减少动画（无障碍）

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 十一、无障碍设计

### 11.1 颜色对比度

- 正文文字与背景对比度 ≥ 4.5:1
- 大号文字与背景对比度 ≥ 3:1
- 交互元素与背景对比度 ≥ 3:1

### 11.2 焦点状态

```css
/* 键盘焦点样式 */
:focus-visible {
  outline: 2px solid var(--brand-primary);
  outline-offset: 2px;
}

/* 隐藏鼠标焦点 */
:focus:not(:focus-visible) {
  outline: none;
}
```

### 11.3 屏幕阅读器

```tsx
// 仅屏幕阅读器可见
<span className="sr-only">认可度 96.7%</span>

// CSS
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
```

---

## 十二、设计资源

### 12.1 设计工具

- **Figma** - UI设计与原型
- **Ant Design Figma Kit** - 组件库

### 12.2 图片资源

- 封面图比例：16:9
- 缩略图尺寸：300x200
- 头像尺寸：100x100 (圆形)
- 图片格式：WebP优先，兼容JPEG

### 12.3 设计交付清单

- [ ] 色彩规范
- [ ] 字体规范
- [ ] 组件库
- [ ] 页面原型
  - [ ] 首页
  - [ ] 条目列表页
  - [ ] 条目详情页
  - [ ] 搜索结果页
  - [ ] 地图视图
  - [ ] 节气日历
  - [ ] 用户中心
  - [ ] 投稿页面
  - [ ] 管理后台
- [ ] 响应式适配方案
- [ ] 明暗主题对照
- [ ] 多语言布局适配
