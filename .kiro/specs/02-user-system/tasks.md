# Sprint 1: 用户系统 - 任务列表

## 后端任务

### TASK-1: Auth 模块基础
- [ ] 创建 auth.module.ts
- [ ] 创建 auth.controller.ts
- [ ] 创建 auth.service.ts
- [ ] 配置 JWT 模块
- [ ] 创建 JWT 策略 (jwt.strategy.ts)

### TASK-2: 注册功能
- [ ] 创建 RegisterDto (邮箱、密码、昵称验证)
- [ ] 实现邮箱唯一性检查
- [ ] 实现昵称唯一性检查
- [ ] 实现密码加密 (bcrypt)
- [ ] 实现注册接口 `POST /auth/register`
- [ ] 注册成功返回 Token

### TASK-3: 登录功能
- [ ] 创建 LoginDto
- [ ] 实现密码验证
- [ ] 实现登录接口 `POST /auth/login`
- [ ] 更新最后登录时间
- [ ] 检查用户状态 (是否被封禁)

### TASK-4: 密码重置
- [ ] 创建 ForgotPasswordDto
- [ ] 创建 ResetPasswordDto
- [ ] 实现重置 Token 生成和存储 (Redis)
- [ ] 实现发送重置邮件 (可先 mock)
- [ ] 实现忘记密码接口 `POST /auth/forgot-password`
- [ ] 实现重置密码接口 `POST /auth/reset-password`

### TASK-5: 认证守卫
- [ ] 创建 JwtAuthGuard
- [ ] 创建 RolesGuard
- [ ] 创建 @CurrentUser() 装饰器
- [ ] 创建 @Roles() 装饰器
- [ ] 测试守卫功能

### TASK-6: User 模块
- [ ] 创建 user.module.ts
- [ ] 创建 user.controller.ts
- [ ] 创建 user.service.ts
- [ ] 创建 User 实体

### TASK-7: 用户信息接口
- [ ] 实现获取当前用户 `GET /users/me`
- [ ] 实现更新用户信息 `PUT /users/me`
- [ ] 创建 UpdateUserDto
- [ ] 实现昵称唯一性检查

### TASK-8: 头像上传
- [ ] 配置 Multer 文件上传
- [ ] 实现头像上传到 MinIO
- [ ] 实现头像 URL 更新
- [ ] 实现头像接口 `POST /users/me/avatar`

### TASK-9: 修改密码
- [ ] 创建 ChangePasswordDto
- [ ] 实现旧密码验证
- [ ] 实现密码更新
- [ ] 实现修改密码接口 `PUT /users/me/password`

### TASK-10: 用户公开信息
- [ ] 实现获取用户公开信息 `GET /users/:id`
- [ ] 排除敏感字段
- [ ] 包含用户统计数据

### TASK-11: 用户列表接口
- [ ] 实现我的投稿列表 `GET /users/me/entries`
- [ ] 实现我的收藏列表 `GET /users/me/favorites`
- [ ] 支持分页和筛选

### TASK-12: 通知模块
- [ ] 创建 Notification 实体
- [ ] 创建 notification.service.ts
- [ ] 实现通知列表接口 `GET /users/me/notifications`
- [ ] 实现标记已读接口 `PUT /users/me/notifications/read`

## 前端任务

### TASK-13: API 封装
- [ ] 创建 auth.ts API 文件
- [ ] 创建 user.ts API 文件
- [ ] 定义请求和响应类型
- [ ] 配置 Token 自动携带

### TASK-14: 状态管理
- [ ] 创建 authStore.ts
- [ ] 实现 login 方法
- [ ] 实现 register 方法
- [ ] 实现 logout 方法
- [ ] 实现 fetchUser 方法
- [ ] 实现 Token 持久化

### TASK-15: 路由配置
- [ ] 配置认证相关路由
- [ ] 配置用户中心路由
- [ ] 创建 PrivateRoute 组件
- [ ] 实现登录后跳转

### TASK-16: 登录页面
- [ ] 创建 Login.tsx 页面
- [ ] 实现登录表单
- [ ] 实现表单验证
- [ ] 实现错误提示
- [ ] 添加忘记密码和注册链接

### TASK-17: 注册页面
- [ ] 创建 Register.tsx 页面
- [ ] 实现注册表单
- [ ] 实现密码强度提示
- [ ] 实现用户协议复选框
- [ ] 实现表单验证

### TASK-18: 忘记密码页面
- [ ] 创建 ForgotPassword.tsx 页面
- [ ] 实现邮箱输入表单
- [ ] 实现发送成功提示

### TASK-19: 重置密码页面
- [ ] 创建 ResetPassword.tsx 页面
- [ ] 实现新密码表单
- [ ] 实现重置成功跳转

### TASK-20: 用户中心布局
- [ ] 创建 UserCenter.tsx 布局
- [ ] 实现侧边栏导航
- [ ] 实现 Tab 切换
- [ ] 显示用户基本信息卡片

### TASK-21: 个人资料页面
- [ ] 创建 Profile.tsx 页面
- [ ] 实现头像上传组件
- [ ] 实现资料编辑表单
- [ ] 实现地域选择器
- [ ] 实现保存功能

### TASK-22: 我的投稿页面
- [ ] 创建 MyEntries.tsx 页面
- [ ] 实现条目列表展示
- [ ] 实现状态筛选
- [ ] 实现分页

### TASK-23: 我的收藏页面
- [ ] 创建 MyFavorites.tsx 页面
- [ ] 实现收藏列表展示
- [ ] 实现分页

### TASK-24: 通知页面
- [ ] 创建 Notifications.tsx 页面
- [ ] 实现通知列表
- [ ] 实现未读标记
- [ ] 实现标记已读功能

### TASK-25: 通用组件
- [ ] 创建 Header 组件 (含用户菜单)
- [ ] 创建 UserAvatar 组件
- [ ] 创建 NotificationBadge 组件

## 测试任务

### TASK-26: 后端测试
- [ ] 编写 AuthService 单元测试
- [ ] 编写 UserService 单元测试
- [ ] 编写认证接口集成测试
- [ ] 编写用户接口集成测试

### TASK-27: 前端测试
- [ ] 编写 Login 组件测试
- [ ] 编写 Register 组件测试
- [ ] 编写 authStore 测试

## 完成标准

- [ ] 用户可以注册新账号
- [ ] 用户可以登录/登出
- [ ] 用户可以重置密码
- [ ] 用户可以修改个人资料
- [ ] 用户可以上传头像
- [ ] 用户可以查看我的投稿/收藏
- [ ] 用户可以查看通知
- [ ] 所有接口有 Swagger 文档
- [ ] 核心功能有测试覆盖

## 参考文档

- #[[file:.kiro/specs/02-user-system/design.md]]
- #[[file:docs/API接口文档.md]]
- #[[file:docs/UI设计规范.md]]
