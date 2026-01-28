# Sprint 5: 社区功能 - 设计文档

## 技术设计

### 1. 评论系统架构

```
┌─────────────────────────────────────────────────────────────┐
│                      评论系统架构                            │
├─────────────────────────────────────────────────────────────┤
│  前端组件                                                    │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │ CommentList │  │CommentInput │  │ CommentCard │         │
│  │   评论列表   │  │  评论输入框  │  │  评论卡片   │         │
│  └─────────────┘  └─────────────┘  └─────────────┘         │
│         │                │                │                 │
│         └────────────────┼────────────────┘                 │
│                          ▼                                  │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Comment Service (前端)                  │   │
│  │  - 评论CRUD  - 点赞管理  - 回复处理  - 分页加载      │   │
│  └─────────────────────────────────────────────────────┘   │
│                          │                                  │
├──────────────────────────┼──────────────────────────────────┤
│                          ▼                                  │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Comment Controller                      │   │
│  │  POST /entries/:id/comments  - 发表评论              │   │
│  │  GET /entries/:id/comments   - 获取评论列表          │   │
│  │  DELETE /comments/:id        - 删除评论              │   │
│  │  POST /comments/:id/like     - 点赞评论              │   │
│  │  DELETE /comments/:id/like   - 取消点赞              │   │
│  │  POST /comments/:id/report   - 举报评论              │   │
│  └─────────────────────────────────────────────────────┘   │
│                          │                                  │
│                          ▼                                  │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Comment Service (后端)                  │   │
│  │  - 评论存储  - 嵌套处理  - 点赞计数  - 敏感词过滤    │   │
│  └─────────────────────────────────────────────────────┘   │
│                          │                                  │
│         ┌────────────────┼────────────────┐                │
│         ▼                ▼                ▼                │
│  ┌───────────┐    ┌───────────┐    ┌───────────┐          │
│  │PostgreSQL │    │   Redis   │    │ 敏感词库   │          │
│  │ comments  │    │ 点赞缓存  │    │           │          │
│  └───────────┘    └───────────┘    └───────────┘          │
└─────────────────────────────────────────────────────────────┘
```

### 2. 通知系统架构

```
┌─────────────────────────────────────────────────────────────┐
│                      通知系统架构                            │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                  事件触发源                          │   │
│  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐   │   │
│  │  │评论回复 │ │审核结果 │ │获得投票 │ │系统公告 │   │   │
│  │  └────┬────┘ └────┬────┘ └────┬────┘ └────┬────┘   │   │
│  └───────┼───────────┼───────────┼───────────┼─────────┘   │
│          └───────────┴───────────┴───────────┘             │
│                          │                                  │
│                          ▼                                  │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Notification Service                    │   │
│  │  - 创建通知  - 批量发送  - 已读标记  - 通知聚合      │   │
│  └─────────────────────────────────────────────────────┘   │
│                          │                                  │
│         ┌────────────────┼────────────────┐                │
│         ▼                ▼                ▼                │
│  ┌───────────┐    ┌───────────┐    ┌───────────┐          │
│  │PostgreSQL │    │   Redis   │    │  WebSocket │          │
│  │notifications│  │ 未读计数  │    │  实时推送  │          │
│  └───────────┘    └───────────┘    └───────────┘          │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## 数据模型

### 评论表 (comments)

```sql
CREATE TABLE comments (
    id SERIAL PRIMARY KEY,
    entry_id INTEGER NOT NULL REFERENCES entries(id),
    user_id INTEGER NOT NULL REFERENCES users(id),
    parent_id INTEGER REFERENCES comments(id),
    reply_to_user_id INTEGER REFERENCES users(id),
    content TEXT NOT NULL,
    like_count INTEGER DEFAULT 0,
    is_featured BOOLEAN DEFAULT FALSE,
    is_deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_comments_entry ON comments(entry_id);
CREATE INDEX idx_comments_parent ON comments(parent_id);
CREATE INDEX idx_comments_user ON comments(user_id);
```

### 评论点赞表 (comment_likes)

```sql
CREATE TABLE comment_likes (
    id SERIAL PRIMARY KEY,
    comment_id INTEGER NOT NULL REFERENCES comments(id),
    user_id INTEGER NOT NULL REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(comment_id, user_id)
);
```

### 举报表 (reports)

```sql
CREATE TABLE reports (
    id SERIAL PRIMARY KEY,
    reporter_id INTEGER NOT NULL REFERENCES users(id),
    target_type VARCHAR(20) NOT NULL, -- entry/comment/user
    target_id INTEGER NOT NULL,
    reason VARCHAR(50) NOT NULL,
    description TEXT,
    status VARCHAR(20) DEFAULT 'pending',
    handler_id INTEGER REFERENCES users(id),
    handle_result TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    handled_at TIMESTAMP
);
```

### 通知表 (notifications)

```sql
CREATE TABLE notifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    type VARCHAR(50) NOT NULL,
    title VARCHAR(200) NOT NULL,
    content TEXT,
    reference_type VARCHAR(50),
    reference_id INTEGER,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_notifications_user ON notifications(user_id, is_read);
```

## API 设计

### 评论接口

| 方法 | 路径 | 描述 |
|-----|------|------|
| GET | /entries/:id/comments | 获取条目评论列表 |
| POST | /entries/:id/comments | 发表评论 |
| DELETE | /comments/:id | 删除评论 |
| POST | /comments/:id/like | 点赞评论 |
| DELETE | /comments/:id/like | 取消点赞 |
| POST | /comments/:id/report | 举报评论 |

### 通知接口

| 方法 | 路径 | 描述 |
|-----|------|------|
| GET | /users/me/notifications | 获取通知列表 |
| PUT | /users/me/notifications/read | 标记已读 |
| GET | /users/me/notifications/unread-count | 获取未读数量 |

## 组件设计

### CommentList 组件

```typescript
interface CommentListProps {
  entryId: number;
  sortBy?: 'newest' | 'hot';
}

// 功能：
// - 加载评论列表
// - 支持排序切换
// - 支持分页加载
// - 显示评论总数
```

### CommentInput 组件

```typescript
interface CommentInputProps {
  entryId: number;
  parentId?: number;
  replyToUser?: { id: number; nickname: string };
  onSuccess?: (comment: Comment) => void;
}

// 功能：
// - 文本输入
// - 字数统计 (1-500字)
// - 发送按钮
// - 回复时显示 @用户
```

### CommentCard 组件

```typescript
interface CommentCardProps {
  comment: Comment;
  onReply?: () => void;
  onDelete?: () => void;
  onLike?: () => void;
}

// 功能：
// - 显示用户头像和昵称
// - 显示评论内容
// - 显示评论时间
// - 点赞按钮和计数
// - 回复按钮
// - 删除按钮（自己的评论）
// - 举报按钮
// - 嵌套回复展示
```

### NotificationBell 组件

```typescript
interface NotificationBellProps {
  onClick?: () => void;
}

// 功能：
// - 显示通知图标
// - 显示未读数量红点
// - 点击打开通知面板
```

### NotificationList 组件

```typescript
interface NotificationListProps {
  onItemClick?: (notification: Notification) => void;
}

// 功能：
// - 显示通知列表
// - 区分已读/未读
// - 点击跳转到相关内容
// - 标记已读
// - 全部标记已读
```

### ReportModal 组件

```typescript
interface ReportModalProps {
  targetType: 'entry' | 'comment' | 'user';
  targetId: number;
  onClose: () => void;
  onSuccess?: () => void;
}

// 功能：
// - 举报原因选择
// - 详细说明输入
// - 提交按钮
```

## 业务逻辑

### 评论发表流程

```
1. 用户输入评论内容
2. 前端校验字数 (1-500字)
3. 调用发表评论 API
4. 后端敏感词过滤
5. 保存评论到数据库
6. 如果是回复，创建通知给被回复用户
7. 返回新评论数据
8. 前端更新评论列表
```

### 评论嵌套展示

```
- 一级评论直接展示
- 二级及以下评论折叠在父评论下
- 显示 "查看更多回复" 按钮
- 回复时显示 @被回复用户
```

### 通知类型

| 类型 | 触发条件 | 通知内容 |
|-----|---------|---------|
| comment_reply | 评论被回复 | "XX 回复了你的评论" |
| entry_approved | 条目审核通过 | "你的条目《XX》已通过审核" |
| entry_rejected | 条目审核拒绝 | "你的条目《XX》未通过审核" |
| entry_voted | 条目获得投票 | "你的条目《XX》获得了新的投票" |
| system | 系统公告 | 公告内容 |

### 举报处理流程

```
1. 用户提交举报
2. 举报进入待处理队列
3. 管理员查看举报详情
4. 管理员处理：
   - 忽略：举报无效
   - 删除：删除被举报内容
   - 警告：警告被举报用户
   - 封禁：封禁被举报用户
5. 通知举报人处理结果（可选）
```

## 参考文档

- #[[file:docs/API接口文档.md]]
- #[[file:docs/数据库设计.md]]
- #[[file:docs/UI设计规范.md]]
