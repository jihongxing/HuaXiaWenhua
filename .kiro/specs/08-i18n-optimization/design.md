# Sprint 7: 国际化与优化 - 设计文档

## 技术设计

### 1. 国际化架构

```
┌─────────────────────────────────────────────────────────────┐
│                      国际化架构                              │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                  i18n Provider                       │   │
│  │  - 语言检测  - 语言切换  - 翻译函数  - 格式化       │   │
│  └─────────────────────────────────────────────────────┘   │
│                          │                                  │
│         ┌────────────────┼────────────────┐                │
│         ▼                ▼                ▼                │
│  ┌───────────┐    ┌───────────┐    ┌───────────┐          │
│  │  zh-CN    │    │    en     │    │    hi     │          │
│  │  简体中文  │    │   英语    │    │  印地语   │          │
│  └───────────┘    └───────────┘    └───────────┘          │
│  ┌───────────┐    ┌───────────┐                           │
│  │    es     │    │    fr     │                           │
│  │  西班牙语  │    │   法语    │                           │
│  └───────────┘    └───────────┘                           │
│                                                             │
│  翻译文件结构：                                              │
│  /locales                                                   │
│    /zh-CN                                                   │
│      common.json    - 通用文本                              │
│      entry.json     - 条目相关                              │
│      user.json      - 用户相关                              │
│      admin.json     - 管理后台                              │
│    /en                                                      │
│      ...                                                    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 2. 主题系统架构

```
┌─────────────────────────────────────────────────────────────┐
│                      主题系统                               │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                  Theme Provider                      │   │
│  │  - 主题状态  - 主题切换  - CSS 变量注入              │   │
│  └─────────────────────────────────────────────────────┘   │
│                          │                                  │
│         ┌────────────────┼────────────────┐                │
│         ▼                ▼                ▼                │
│  ┌───────────┐    ┌───────────┐    ┌───────────┐          │
│  │   Light   │    │   Dark    │    │  System   │          │
│  │  亮色主题  │    │  暗色主题  │    │ 跟随系统  │          │
│  └───────────┘    └───────────┘    └───────────┘          │
│                                                             │
│  CSS 变量定义：                                              │
│  :root {                                                    │
│    --color-primary: #2563eb;                               │
│    --color-bg: #ffffff;                                    │
│    --color-text: #1f2937;                                  │
│    ...                                                      │
│  }                                                          │
│                                                             │
│  [data-theme="dark"] {                                      │
│    --color-primary: #3b82f6;                               │
│    --color-bg: #111827;                                    │
│    --color-text: #f9fafb;                                  │
│    ...                                                      │
│  }                                                          │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 3. 字号系统

```
┌─────────────────────────────────────────────────────────────┐
│                      字号系统                               │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  字号级别：                                                  │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  small    - 基准 14px (0.875rem)                    │   │
│  │  normal   - 基准 16px (1rem)                        │   │
│  │  large    - 基准 18px (1.125rem)                    │   │
│  │  xlarge   - 基准 20px (1.25rem)                     │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  实现方式：                                                  │
│  html[data-font-size="small"] { font-size: 14px; }         │
│  html[data-font-size="normal"] { font-size: 16px; }        │
│  html[data-font-size="large"] { font-size: 18px; }         │
│  html[data-font-size="xlarge"] { font-size: 20px; }        │
│                                                             │
│  组件使用 rem 单位，自动响应字号变化                         │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## 数据模型

### 用户偏好表 (user_preferences)

```sql
CREATE TABLE user_preferences (
    id SERIAL PRIMARY KEY,
    user_id INTEGER UNIQUE REFERENCES users(id),
    language VARCHAR(10) DEFAULT 'zh-CN',
    theme VARCHAR(20) DEFAULT 'system',
    font_size VARCHAR(20) DEFAULT 'normal',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## API 设计

### 用户偏好接口

| 方法 | 路径 | 描述 |
|-----|------|------|
| GET | /users/me/preferences | 获取用户偏好 |
| PUT | /users/me/preferences | 更新用户偏好 |

## 组件设计

### I18nProvider 组件

```typescript
interface I18nProviderProps {
  children: React.ReactNode;
  defaultLanguage?: string;
}

// 功能：
// - 初始化 i18n
// - 检测浏览器语言
// - 提供翻译函数
// - 语言切换
```

### ThemeProvider 组件

```typescript
interface ThemeProviderProps {
  children: React.ReactNode;
  defaultTheme?: 'light' | 'dark' | 'system';
}

// 功能：
// - 初始化主题
// - 监听系统主题变化
// - 注入 CSS 变量
// - 主题切换
```

### LanguageSwitcher 组件

```typescript
interface LanguageSwitcherProps {
  variant?: 'dropdown' | 'buttons';
}

// 功能：
// - 显示当前语言
// - 语言选择下拉/按钮组
// - 切换语言
```

### ThemeSwitcher 组件

```typescript
interface ThemeSwitcherProps {
  variant?: 'toggle' | 'dropdown';
}

// 功能：
// - 显示当前主题
// - 主题切换按钮
// - 亮色/暗色/系统选项
```

### FontSizeSwitcher 组件

```typescript
interface FontSizeSwitcherProps {
  variant?: 'slider' | 'buttons';
}

// 功能：
// - 显示当前字号
// - 字号选择
// - 预览效果
```

### SettingsPanel 组件

```typescript
interface SettingsPanelProps {
  onClose?: () => void;
}

// 功能：
// - 设置面板布局
// - 语言设置
// - 主题设置
// - 字号设置
// - 保存/重置
```

### LazyImage 组件

```typescript
interface LazyImageProps {
  src: string;
  alt: string;
  placeholder?: string;
  fallback?: string;
  className?: string;
}

// 功能：
// - Intersection Observer 懒加载
// - 占位图显示
// - 加载失败处理
// - 加载动画
```

## 翻译文件结构

### zh-CN/common.json

```json
{
  "nav": {
    "home": "首页",
    "explore": "探索",
    "submit": "投稿",
    "login": "登录",
    "register": "注册"
  },
  "settings": {
    "title": "设置",
    "language": "语言",
    "theme": "主题",
    "fontSize": "字号"
  },
  "theme": {
    "light": "亮色",
    "dark": "暗色",
    "system": "跟随系统"
  },
  "fontSize": {
    "small": "小",
    "normal": "标准",
    "large": "大",
    "xlarge": "超大"
  }
}
```

### en/common.json

```json
{
  "nav": {
    "home": "Home",
    "explore": "Explore",
    "submit": "Submit",
    "login": "Login",
    "register": "Register"
  },
  "settings": {
    "title": "Settings",
    "language": "Language",
    "theme": "Theme",
    "fontSize": "Font Size"
  },
  "theme": {
    "light": "Light",
    "dark": "Dark",
    "system": "System"
  },
  "fontSize": {
    "small": "Small",
    "normal": "Normal",
    "large": "Large",
    "xlarge": "Extra Large"
  }
}
```

## 性能优化策略

### 路由懒加载

```typescript
// 路由配置
const routes = [
  {
    path: '/',
    component: lazy(() => import('./pages/Home')),
  },
  {
    path: '/entry/:id',
    component: lazy(() => import('./pages/EntryDetail')),
  },
  {
    path: '/admin',
    component: lazy(() => import('./pages/Admin')),
  },
];
```

### 图片懒加载

```typescript
// 使用 Intersection Observer
const LazyImage = ({ src, alt, placeholder }) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const imgRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsLoaded(true);
          observer.disconnect();
        }
      },
      { rootMargin: '100px' }
    );

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <img
      ref={imgRef}
      src={isLoaded ? src : placeholder}
      alt={alt}
    />
  );
};
```

### 缓存策略

```typescript
// Service Worker 缓存策略
const cacheStrategies = {
  // 静态资源 - Cache First
  static: 'CacheFirst',
  // API 请求 - Network First
  api: 'NetworkFirst',
  // 图片 - Stale While Revalidate
  images: 'StaleWhileRevalidate',
};
```

## 无障碍优化

### ARIA 标签示例

```tsx
// 按钮
<button
  aria-label="关闭弹窗"
  aria-pressed={isPressed}
>
  <CloseIcon />
</button>

// 导航
<nav aria-label="主导航">
  <ul role="menubar">
    <li role="menuitem">首页</li>
  </ul>
</nav>

// 表单
<label htmlFor="email">邮箱</label>
<input
  id="email"
  type="email"
  aria-required="true"
  aria-invalid={hasError}
  aria-describedby="email-error"
/>
<span id="email-error" role="alert">
  {errorMessage}
</span>
```

### 键盘导航

```typescript
// 焦点管理
const handleKeyDown = (e: KeyboardEvent) => {
  switch (e.key) {
    case 'Escape':
      closeModal();
      break;
    case 'Tab':
      trapFocus(e);
      break;
    case 'Enter':
    case ' ':
      handleSelect();
      break;
  }
};
```

## 参考文档

- #[[file:docs/UI设计规范.md]]
- #[[file:docs/开发规范.md]]
