# Token迁移指南

## 从localStorage迁移到HttpOnly Cookie

### 为什么要迁移？

1. **安全性提升**：HttpOnly Cookie无法被JavaScript访问，防止XSS攻击窃取Token
2. **自动管理**：浏览器自动处理Cookie的发送和存储
3. **CSRF防护**：配合SameSite属性和CSRF Token提供更好的安全性

### 迁移步骤

#### 后端修改

1. **安装依赖**
```bash
npm install cookie-parser
npm install @types/cookie-parser --save-dev
```

2. **启用Cookie支持**
已在 `main.ts` 中添加：
```typescript
app.use(cookieParser());
```

3. **使用新的Cookie认证端点**
- `/api/v1/auth/cookie/login` - Cookie版登录
- `/api/v1/auth/cookie/register` - Cookie版注册
- `/api/v1/auth/cookie/logout` - Cookie版登出
- `/api/v1/auth/cookie/refresh` - 刷新Token

#### 前端修改

1. **使用Cookie客户端**
```typescript
import { authCookieApi } from '@/api/authCookie';

// 登录
const response = await authCookieApi.login({ phone, password });
// Token自动存储在Cookie中，无需手动处理

// 登出
await authCookieApi.logout();
```

2. **更新axios配置**
```typescript
withCredentials: true  // 允许发送Cookie
```

3. **移除localStorage操作**
```typescript
// 删除这些代码
localStorage.setItem('access_token', token);
localStorage.removeItem('access_token');
```

### 兼容性方案

#### 阶段1：双模式支持（当前）
- 保留原有Bearer Token认证
- 新增Cookie认证
- 前端可选择使用哪种方式

#### 阶段2：逐步迁移
1. 新用户使用Cookie认证
2. 老用户登录时自动迁移
3. 设置迁移期限

#### 阶段3：完全迁移
1. 移除Bearer Token支持
2. 强制使用Cookie认证

### 安全配置

#### Cookie设置
```typescript
response.cookie('access_token', token, {
  httpOnly: true,        // 防止JavaScript访问
  secure: true,          // 仅HTTPS传输（生产环境）
  sameSite: 'strict',    // 防止CSRF
  maxAge: 7 * 24 * 60 * 60 * 1000,  // 7天
});
```

#### CORS配置
```typescript
credentials: true  // 允许跨域发送Cookie
```

### 测试清单

- [ ] Cookie登录功能
- [ ] Cookie注册功能
- [ ] 自动登出（Cookie过期）
- [ ] 跨域Cookie发送
- [ ] HTTPS环境测试
- [ ] 多标签页同步
- [ ] 刷新Token功能

### 回滚方案

如果遇到问题，可以快速回滚到Bearer Token：

1. 前端继续使用 `authApi` 而非 `authCookieApi`
2. 后端保留原有 `/auth/login` 端点
3. 不影响现有用户

### 注意事项

1. **开发环境**：localhost可以使用Cookie，但需要配置CORS
2. **生产环境**：必须使用HTTPS，否则secure Cookie无法工作
3. **子域名**：如果有多个子域名，需要配置Cookie的domain属性
4. **移动端**：WebView需要特殊配置才能支持Cookie

### 性能影响

- Cookie会在每个请求中自动发送，略微增加请求大小
- 减少了前端Token管理的复杂度
- 整体性能影响可忽略

### 监控指标

迁移后需要监控：
- Cookie认证成功率
- Cookie过期导致的401错误
- CSRF Token验证失败率
- 用户登录体验反馈
