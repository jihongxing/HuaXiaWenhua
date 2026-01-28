# Sprint 2: 条目管理 - 任务列表

## 后端任务

### TASK-1: 基础数据模块
- [ ] 创建 SolarTerm 实体
- [ ] 创建 Region 实体
- [ ] 创建 Category 实体
- [ ] 创建 base-data.module.ts
- [ ] 创建 base-data.controller.ts
- [ ] 实现节气列表接口 `GET /solar-terms`
- [ ] 实现当前节气接口 `GET /solar-terms/current`
- [ ] 实现地域列表接口 `GET /regions`
- [ ] 实现地域树接口 `GET /regions/tree`
- [ ] 实现分类列表接口 `GET /categories`

### TASK-2: Entry 实体和模块
- [ ] 创建 Entry 实体
- [ ] 创建 EntryRevision 实体
- [ ] 创建 entry.module.ts
- [ ] 创建 entry.controller.ts
- [ ] 创建 entry.service.ts
- [ ] 创建 revision.service.ts

### TASK-3: 条目列表接口
- [ ] 创建 QueryEntryDto
- [ ] 实现条目列表查询 `GET /entries`
- [ ] 实现分页逻辑
- [ ] 实现多条件筛选（节气、地域、分类）
- [ ] 实现排序（热度、认可度、最新）
- [ ] 实现关联查询（作者、节气、分类）

### TASK-4: 条目详情接口
- [ ] 实现条目详情查询 `GET /entries/:id`
- [ ] 实现浏览量统计
- [ ] 返回用户投票状态
- [ ] 返回用户收藏状态
- [ ] 返回关联多媒体

### TASK-5: 创建条目接口
- [ ] 创建 CreateEntryDto（含验证规则）
- [ ] 实现创建条目 `POST /entries`
- [ ] 实现地域路径自动生成
- [ ] 实现关联多媒体
- [ ] 设置初始审核状态

### TASK-6: 更新条目接口
- [ ] 创建 UpdateEntryDto
- [ ] 实现更新条目 `PUT /entries/:id`
- [ ] 实现权限检查（作者或高级用户）
- [ ] 创建新版本记录
- [ ] 保存内容快照

### TASK-7: 删除条目接口
- [ ] 实现删除条目 `DELETE /entries/:id`
- [ ] 实现权限检查
- [ ] 使用软删除

### TASK-8: 版本历史接口
- [ ] 实现版本列表 `GET /entries/:id/revisions`
- [ ] 实现版本详情 `GET /entries/:id/revisions/:revisionId`
- [ ] 实现版本回滚（管理员）

### TASK-9: Media 模块
- [ ] 创建 Media 实体
- [ ] 创建 media.module.ts
- [ ] 创建 media.controller.ts
- [ ] 创建 media.service.ts
- [ ] 配置 MinIO 客户端

### TASK-10: 多媒体上传接口
- [ ] 创建 UploadTokenDto
- [ ] 实现上传凭证接口 `POST /media/upload-token`
- [ ] 生成预签名 URL
- [ ] 创建媒体记录

### TASK-11: 多媒体确认接口
- [ ] 创建 ConfirmUploadDto
- [ ] 实现上传确认 `POST /media/:id/confirm`
- [ ] 实现图片缩略图生成（Sharp）
- [ ] 更新媒体记录状态

### TASK-12: 多媒体删除接口
- [ ] 实现删除媒体 `DELETE /media/:id`
- [ ] 删除 MinIO 文件
- [ ] 权限检查

## 前端任务

### TASK-13: API 封装
- [ ] 创建 entry.ts API 文件
- [ ] 创建 media.ts API 文件
- [ ] 创建 baseData.ts API 文件
- [ ] 定义所有类型

### TASK-14: 基础选择器组件
- [ ] 创建 RegionSelector 组件（四级联动）
- [ ] 创建 SolarTermSelector 组件
- [ ] 创建 CategorySelector 组件
- [ ] 添加国际化支持

### TASK-15: 条目卡片组件
- [ ] 创建 EntryCard 组件
- [ ] 实现封面图展示
- [ ] 实现基本信息展示
- [ ] 实现认可度/热度展示
- [ ] 实现响应式布局

### TASK-16: 筛选面板组件
- [ ] 创建 FilterPanel 组件
- [ ] 集成地域选择器
- [ ] 集成节气选择器
- [ ] 集成分类选择器
- [ ] 实现筛选状态管理

### TASK-17: 条目列表页
- [ ] 创建 EntryList.tsx 页面
- [ ] 实现条目网格布局
- [ ] 集成筛选面板
- [ ] 实现排序选择
- [ ] 实现分页/无限滚动
- [ ] 实现空状态

### TASK-18: 多媒体上传组件
- [ ] 创建 MediaUploader 组件
- [ ] 实现图片上传
- [ ] 实现视频上传
- [ ] 实现上传进度显示
- [ ] 实现拖拽排序
- [ ] 实现预览和删除

### TASK-19: 条目表单 - 基础信息
- [ ] 创建 BasicInfoStep 组件
- [ ] 实现标题输入
- [ ] 实现别名输入（标签形式）
- [ ] 实现简介输入
- [ ] 集成节气选择器
- [ ] 集成地域选择器
- [ ] 集成分类选择器

### TASK-20: 条目表单 - 内容编辑
- [ ] 创建 ContentStep 组件
- [ ] 集成富文本编辑器
- [ ] 实现活动流程步骤编辑器
- [ ] 实现文化意义输入
- [ ] 实现历史渊源输入

### TASK-21: 条目表单 - 多媒体
- [ ] 创建 MediaStep 组件
- [ ] 集成多媒体上传组件
- [ ] 实现封面图选择
- [ ] 实现媒体排序

### TASK-22: 条目表单 - 来源信息
- [ ] 创建 SourceStep 组件
- [ ] 实现来源列表编辑
- [ ] 实现传承状态选择
- [ ] 实现保护级别选择

### TASK-23: 条目表单 - 预览
- [ ] 创建 PreviewStep 组件
- [ ] 实现完整预览展示
- [ ] 实现提交确认

### TASK-24: 投稿页面
- [ ] 创建 EntryCreate.tsx 页面
- [ ] 实现分步表单向导
- [ ] 实现步骤导航
- [ ] 实现草稿自动保存
- [ ] 实现提交逻辑

### TASK-25: 条目详情页
- [ ] 创建 EntryDetail.tsx 页面
- [ ] 实现基本信息展示
- [ ] 实现 Tab 切换
- [ ] 实现图片画廊
- [ ] 实现视频播放
- [ ] 实现编辑历史展示
- [ ] 实现相关条目推荐

### TASK-26: 编辑页面
- [ ] 创建 EntryEdit.tsx 页面
- [ ] 复用条目表单
- [ ] 实现数据预填
- [ ] 实现编辑说明输入

### TASK-27: 路由配置
- [ ] 配置条目列表路由 `/entries`
- [ ] 配置条目详情路由 `/entries/:id`
- [ ] 配置投稿路由 `/contribute`
- [ ] 配置编辑路由 `/entries/:id/edit`

## 测试任务

### TASK-28: 后端测试
- [ ] 编写 EntryService 单元测试
- [ ] 编写 MediaService 单元测试
- [ ] 编写条目接口集成测试

### TASK-29: 前端测试
- [ ] 编写 EntryCard 组件测试
- [ ] 编写 RegionSelector 组件测试
- [ ] 编写 EntryForm 组件测试

## 完成标准

- [ ] 可以浏览条目列表
- [ ] 可以查看条目详情
- [ ] 可以创建新条目
- [ ] 可以编辑条目
- [ ] 可以上传多媒体
- [ ] 可以查看编辑历史
- [ ] 筛选和排序功能正常
- [ ] 草稿保存功能正常
- [ ] 所有接口有 Swagger 文档

## 参考文档

- #[[file:.kiro/specs/03-entry-management/design.md]]
- #[[file:docs/API接口文档.md]]
- #[[file:docs/功能需求列表.md]]
