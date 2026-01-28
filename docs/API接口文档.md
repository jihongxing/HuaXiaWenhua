# API接口文档

> 基于功能需求列表和数据库设计，定义前后端交互接口

## 一、接口规范

### 1.1 基础信息

| 项目 | 说明 |
|-----|------|
| 基础路径 | `/api/v1` |
| 协议 | HTTPS |
| 数据格式 | JSON |
| 字符编码 | UTF-8 |
| 认证方式 | Bearer Token (JWT) |

### 1.2 请求头

```
Content-Type: application/json
Authorization: Bearer <token>  // 需要认证的接口
```

### 1.3 响应格式

**成功响应：**
```json
{
  "code": 0,
  "message": "success",
  "data": { ... }
}
```

**分页响应：**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "list": [ ... ],
    "pagination": {
      "page": 1,
      "pageSize": 20,
      "total": 100,
      "totalPages": 5
    }
  }
}
```

**错误响应：**
```json
{
  "code": 40001,
  "message": "参数错误",
  "errors": [
    { "field": "title", "message": "标题不能为空" }
  ]
}
```

### 1.4 错误码

| 错误码 | 说明 |
|-------|------|
| 0 | 成功 |
| 40001 | 参数错误 |
| 40002 | 数据格式错误 |
| 40101 | 未登录 |
| 40102 | Token过期 |
| 40301 | 无权限 |
| 40401 | 资源不存在 |
| 40901 | 资源冲突 |
| 42901 | 请求过于频繁 |
| 50001 | 服务器内部错误 |
| 50301 | 服务不可用 |

---

## 二、认证接口

### 2.1 用户注册

**POST** `/auth/register`

**请求参数：**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "nickname": "用户昵称"
}
```

**响应：**
```json
{
  "code": 0,
  "message": "注册成功",
  "data": {
    "id": 1,
    "email": "user@example.com",
    "nickname": "用户昵称",
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

**错误码：**
- 40001: 参数错误（邮箱格式、密码长度等）
- 40901: 邮箱已被注册

---

### 2.2 用户登录

**POST** `/auth/login`

**请求参数：**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**响应：**
```json
{
  "code": 0,
  "message": "登录成功",
  "data": {
    "id": 1,
    "email": "user@example.com",
    "nickname": "用户昵称",
    "avatar": "https://cdn.example.com/avatar/1.jpg",
    "role": "user",
    "level": 2,
    "points": 150,
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "expiresIn": 604800
  }
}
```

**错误码：**
- 40001: 邮箱或密码错误
- 40301: 账号已被禁用

---

### 2.3 退出登录

**POST** `/auth/logout`

**请求头：** 需要 Authorization

**响应：**
```json
{
  "code": 0,
  "message": "退出成功"
}
```

---

### 2.4 刷新Token

**POST** `/auth/refresh`

**请求头：** 需要 Authorization

**响应：**
```json
{
  "code": 0,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "expiresIn": 604800
  }
}
```

---

### 2.5 忘记密码

**POST** `/auth/forgot-password`

**请求参数：**
```json
{
  "email": "user@example.com"
}
```

**响应：**
```json
{
  "code": 0,
  "message": "重置邮件已发送"
}
```

---

### 2.6 重置密码

**POST** `/auth/reset-password`

**请求参数：**
```json
{
  "token": "reset_token_from_email",
  "password": "newpassword123"
}
```

**响应：**
```json
{
  "code": 0,
  "message": "密码重置成功"
}
```

---

## 三、用户接口

### 3.1 获取当前用户信息

**GET** `/users/me`

**请求头：** 需要 Authorization

**响应：**
```json
{
  "code": 0,
  "data": {
    "id": 1,
    "email": "user@example.com",
    "nickname": "用户昵称",
    "avatar": "https://cdn.example.com/avatar/1.jpg",
    "bio": "个人简介",
    "hometownRegion": {
      "id": 123,
      "path": "浙江省/杭州市/临安区"
    },
    "role": "user",
    "level": 2,
    "points": 150,
    "entryCount": 5,
    "editCount": 12,
    "createdAt": "2024-01-01T00:00:00Z"
  }
}
```

---

### 3.2 更新用户信息

**PUT** `/users/me`

**请求头：** 需要 Authorization

**请求参数：**
```json
{
  "nickname": "新昵称",
  "bio": "新的个人简介",
  "hometownRegionId": 123
}
```

**响应：**
```json
{
  "code": 0,
  "message": "更新成功",
  "data": { ... }
}
```

---

### 3.3 更新头像

**POST** `/users/me/avatar`

**请求头：** 需要 Authorization

**请求参数：** `multipart/form-data`
- `file`: 图片文件

**响应：**
```json
{
  "code": 0,
  "data": {
    "avatar": "https://cdn.example.com/avatar/1_new.jpg"
  }
}
```

---

### 3.4 修改密码

**PUT** `/users/me/password`

**请求头：** 需要 Authorization

**请求参数：**
```json
{
  "oldPassword": "oldpassword123",
  "newPassword": "newpassword123"
}
```

**响应：**
```json
{
  "code": 0,
  "message": "密码修改成功"
}
```

---

### 3.5 获取用户公开信息

**GET** `/users/:id`

**响应：**
```json
{
  "code": 0,
  "data": {
    "id": 1,
    "nickname": "用户昵称",
    "avatar": "https://cdn.example.com/avatar/1.jpg",
    "bio": "个人简介",
    "level": 2,
    "entryCount": 5,
    "badges": [
      { "code": "first_entry", "name": "初心者", "earnedAt": "2024-01-15" }
    ],
    "createdAt": "2024-01-01T00:00:00Z"
  }
}
```

---

### 3.6 获取我的投稿

**GET** `/users/me/entries`

**请求头：** 需要 Authorization

**查询参数：**
| 参数 | 类型 | 必填 | 说明 |
|-----|------|-----|------|
| status | string | 否 | 状态筛选：pending/approved/rejected/all |
| page | number | 否 | 页码，默认1 |
| pageSize | number | 否 | 每页数量，默认20 |

**响应：**
```json
{
  "code": 0,
  "data": {
    "list": [
      {
        "id": 1,
        "title": "条目标题",
        "summary": "一句话简介",
        "coverImage": "https://...",
        "reviewStatus": "approved",
        "viewCount": 100,
        "upvoteCount": 50,
        "approvalRate": 92.5,
        "createdAt": "2024-01-01T00:00:00Z"
      }
    ],
    "pagination": { ... }
  }
}
```

---

### 3.7 获取我的收藏

**GET** `/users/me/favorites`

**请求头：** 需要 Authorization

**查询参数：**
| 参数 | 类型 | 必填 | 说明 |
|-----|------|-----|------|
| page | number | 否 | 页码 |
| pageSize | number | 否 | 每页数量 |

**响应：** 同条目列表格式

---

### 3.8 获取我的通知

**GET** `/users/me/notifications`

**请求头：** 需要 Authorization

**查询参数：**
| 参数 | 类型 | 必填 | 说明 |
|-----|------|-----|------|
| isRead | boolean | 否 | 是否已读 |
| page | number | 否 | 页码 |
| pageSize | number | 否 | 每页数量 |

**响应：**
```json
{
  "code": 0,
  "data": {
    "list": [
      {
        "id": 1,
        "type": "review_approved",
        "title": "您的条目已通过审核",
        "content": "《XX民俗》已通过审核并发布",
        "referenceType": "entry",
        "referenceId": 123,
        "isRead": false,
        "createdAt": "2024-01-15T10:00:00Z"
      }
    ],
    "pagination": { ... },
    "unreadCount": 5
  }
}
```

---

### 3.9 标记通知已读

**PUT** `/users/me/notifications/read`

**请求头：** 需要 Authorization

**请求参数：**
```json
{
  "ids": [1, 2, 3]  // 通知ID数组，为空则标记全部已读
}
```

**响应：**
```json
{
  "code": 0,
  "message": "标记成功"
}
```


---

## 四、条目接口

### 4.1 获取条目列表

**GET** `/entries`

**查询参数：**
| 参数 | 类型 | 必填 | 说明 |
|-----|------|-----|------|
| keyword | string | 否 | 搜索关键词 |
| solarTermId | number | 否 | 节气ID |
| provinceId | number | 否 | 省份ID |
| cityId | number | 否 | 城市ID |
| countyId | number | 否 | 县区ID |
| categoryId | number | 否 | 分类ID |
| heritageStatus | string | 否 | 传承状态 |
| sortBy | string | 否 | 排序：heat/approval/newest/views，默认heat |
| page | number | 否 | 页码，默认1 |
| pageSize | number | 否 | 每页数量，默认20，最大50 |

**响应：**
```json
{
  "code": 0,
  "data": {
    "list": [
      {
        "id": 1,
        "title": "临安立春祭祖",
        "summary": "临安地区立春时节的祭祖仪式",
        "coverImage": "https://cdn.example.com/entries/1/cover.jpg",
        "solarTerm": { "id": 1, "name": "立春" },
        "region": {
          "provinceId": 1,
          "provinceName": "浙江省",
          "cityId": 2,
          "cityName": "杭州市",
          "countyId": 3,
          "countyName": "临安区",
          "path": "浙江省/杭州市/临安区"
        },
        "category": { "id": 1, "name": "祭祀仪式" },
        "heritageStatus": "active",
        "viewCount": 1234,
        "upvoteCount": 89,
        "downvoteCount": 3,
        "approvalRate": 96.7,
        "heatScore": 856,
        "author": {
          "id": 1,
          "nickname": "用户昵称",
          "avatar": "https://..."
        },
        "publishedAt": "2024-01-01T00:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "pageSize": 20,
      "total": 100,
      "totalPages": 5
    }
  }
}
```

---

### 4.2 获取条目详情

**GET** `/entries/:id`

**响应：**
```json
{
  "code": 0,
  "data": {
    "id": 1,
    "title": "临安立春祭祖",
    "aliases": ["立春祭", "春祭"],
    "summary": "临安地区立春时节的祭祖仪式",
    
    "solarTerm": { "id": 1, "name": "立春" },
    "lunarDate": "正月初一",
    "duration": "一天",
    "frequency": "每年",
    
    "region": {
      "provinceId": 1,
      "provinceName": "浙江省",
      "cityId": 2,
      "cityName": "杭州市",
      "countyId": 3,
      "countyName": "临安区",
      "townId": 4,
      "townName": "XX镇",
      "specificLocation": "XX祠堂",
      "path": "浙江省/杭州市/临安区/XX镇"
    },
    "latitude": 30.2345,
    "longitude": 119.7234,
    
    "category": { "id": 1, "name": "祭祀仪式" },
    "subCategory": { "id": 11, "name": "祖先祭祀" },
    
    "description": "详细描述内容...",
    "process": [
      { "step": 1, "title": "准备阶段", "content": "准备祭品..." },
      { "step": 2, "title": "仪式开始", "content": "点燃香烛..." }
    ],
    "culturalMeaning": "文化意义...",
    "historicalOrigin": "历史渊源...",
    "relatedLegends": "相关传说...",
    "taboos": "禁忌事项...",
    
    "sources": [
      { "type": "book", "content": "《临安县志》第三卷" },
      { "type": "oral", "content": "口述人：张XX，78岁" }
    ],
    
    "heritageStatus": "active",
    "lastHeldYear": 2024,
    "participantScale": "约200人",
    "protectionLevel": "county",
    
    "coverImage": "https://cdn.example.com/entries/1/cover.jpg",
    "images": [
      {
        "id": 1,
        "url": "https://cdn.example.com/entries/1/images/001.jpg",
        "thumbnailUrl": "https://cdn.example.com/entries/1/images/001_thumb.jpg",
        "title": "祭祀现场",
        "description": "村民们在祠堂前祭祀"
      }
    ],
    "videos": [
      {
        "id": 1,
        "url": "https://cdn.example.com/entries/1/videos/001.mp4",
        "thumbnailUrl": "https://...",
        "title": "仪式全程",
        "duration": 300
      }
    ],
    
    "tags": ["祭祖", "立春", "临安"],
    
    "author": {
      "id": 1,
      "nickname": "用户昵称",
      "avatar": "https://..."
    },
    
    "viewCount": 1234,
    "upvoteCount": 89,
    "downvoteCount": 3,
    "approvalRate": 96.7,
    "heatScore": 856,
    "favoriteCount": 45,
    "commentCount": 23,
    
    "userVote": 1,  // 当前用户投票：1有用/-1无用/null未投票
    "userFavorited": true,  // 当前用户是否收藏
    
    "version": 3,
    "publishedAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-15T10:00:00Z"
  }
}
```

---

### 4.3 创建条目

**POST** `/entries`

**请求头：** 需要 Authorization

**请求参数：**
```json
{
  "title": "条目标题",
  "aliases": ["别名1", "别名2"],
  "summary": "一句话简介",
  
  "solarTermId": 1,
  "lunarDate": "正月初一",
  "duration": "一天",
  "frequency": "每年",
  
  "provinceId": 1,
  "cityId": 2,
  "countyId": 3,
  "townId": 4,
  "specificLocation": "XX祠堂",
  "latitude": 30.2345,
  "longitude": 119.7234,
  
  "categoryId": 1,
  "subCategoryId": 11,
  
  "description": "详细描述",
  "process": [
    { "step": 1, "title": "准备阶段", "content": "..." }
  ],
  "culturalMeaning": "文化意义",
  "historicalOrigin": "历史渊源",
  "relatedLegends": "相关传说",
  "taboos": "禁忌事项",
  
  "sources": [
    { "type": "book", "content": "《XX县志》" }
  ],
  
  "heritageStatus": "active",
  "lastHeldYear": 2024,
  "participantScale": "约200人",
  "protectionLevel": "county",
  
  "coverImageId": 1,
  "mediaIds": [1, 2, 3],
  "tagNames": ["标签1", "标签2"]
}
```

**响应：**
```json
{
  "code": 0,
  "message": "创建成功，等待审核",
  "data": {
    "id": 123,
    "reviewStatus": "pending"
  }
}
```

---

### 4.4 更新条目

**PUT** `/entries/:id`

**请求头：** 需要 Authorization

**请求参数：** 同创建条目，增加：
```json
{
  "editSummary": "本次编辑说明"
}
```

**响应：**
```json
{
  "code": 0,
  "message": "更新成功，等待审核",
  "data": {
    "id": 123,
    "version": 4,
    "reviewStatus": "pending"
  }
}
```

---

### 4.5 删除条目

**DELETE** `/entries/:id`

**请求头：** 需要 Authorization（仅作者或管理员）

**响应：**
```json
{
  "code": 0,
  "message": "删除成功"
}
```

---

### 4.6 获取条目版本历史

**GET** `/entries/:id/revisions`

**查询参数：**
| 参数 | 类型 | 必填 | 说明 |
|-----|------|-----|------|
| page | number | 否 | 页码 |
| pageSize | number | 否 | 每页数量 |

**响应：**
```json
{
  "code": 0,
  "data": {
    "list": [
      {
        "id": 1,
        "version": 3,
        "editor": {
          "id": 1,
          "nickname": "用户昵称"
        },
        "editSummary": "补充了活动流程",
        "reviewStatus": "approved",
        "createdAt": "2024-01-15T10:00:00Z"
      }
    ],
    "pagination": { ... }
  }
}
```

---

### 4.7 获取版本详情

**GET** `/entries/:id/revisions/:revisionId`

**响应：** 返回该版本的完整条目内容快照

---

### 4.8 条目投票

**POST** `/entries/:id/vote`

**请求头：** 需要 Authorization

**请求参数：**
```json
{
  "voteType": 1  // 1有用 -1无用
}
```

**响应：**
```json
{
  "code": 0,
  "message": "投票成功",
  "data": {
    "upvoteCount": 90,
    "downvoteCount": 3,
    "approvalRate": 96.8,
    "userVote": 1
  }
}
```

**错误码：**
- 40901: 已经投过票

---

### 4.9 取消投票

**DELETE** `/entries/:id/vote`

**请求头：** 需要 Authorization

**响应：**
```json
{
  "code": 0,
  "message": "取消成功",
  "data": {
    "upvoteCount": 89,
    "downvoteCount": 3,
    "approvalRate": 96.7,
    "userVote": null
  }
}
```

---

### 4.10 收藏条目

**POST** `/entries/:id/favorite`

**请求头：** 需要 Authorization

**响应：**
```json
{
  "code": 0,
  "message": "收藏成功",
  "data": {
    "favoriteCount": 46,
    "userFavorited": true
  }
}
```

---

### 4.11 取消收藏

**DELETE** `/entries/:id/favorite`

**请求头：** 需要 Authorization

**响应：**
```json
{
  "code": 0,
  "message": "取消成功",
  "data": {
    "favoriteCount": 45,
    "userFavorited": false
  }
}
```

---

### 4.12 举报条目

**POST** `/entries/:id/report`

**请求头：** 需要 Authorization

**请求参数：**
```json
{
  "reason": "inappropriate",  // spam/inappropriate/copyright/other
  "description": "详细说明"
}
```

**响应：**
```json
{
  "code": 0,
  "message": "举报已提交"
}
```


---

## 五、搜索接口

### 5.1 搜索条目

**GET** `/search`

**查询参数：**
| 参数 | 类型 | 必填 | 说明 |
|-----|------|-----|------|
| q | string | 是 | 搜索关键词 |
| solarTermId | number | 否 | 节气ID |
| provinceId | number | 否 | 省份ID |
| cityId | number | 否 | 城市ID |
| countyId | number | 否 | 县区ID |
| categoryId | number | 否 | 分类ID |
| heritageStatus | string | 否 | 传承状态 |
| protectionLevel | string | 否 | 保护级别 |
| sortBy | string | 否 | 排序：relevance/heat/approval/newest |
| page | number | 否 | 页码 |
| pageSize | number | 否 | 每页数量 |

**响应：**
```json
{
  "code": 0,
  "data": {
    "list": [
      {
        "id": 1,
        "title": "临安立春祭祖",
        "summary": "临安地区立春时节的祭祖仪式",
        "highlight": {
          "title": ["临安<em>立春</em>祭祖"],
          "summary": ["临安地区<em>立春</em>时节的祭祖仪式"]
        },
        "coverImage": "https://...",
        "solarTerm": { "id": 1, "name": "立春" },
        "region": { ... },
        "category": { ... },
        "approvalRate": 96.7,
        "heatScore": 856
      }
    ],
    "pagination": { ... },
    "aggregations": {
      "bySolarTerm": [
        { "id": 1, "name": "立春", "count": 15 },
        { "id": 2, "name": "雨水", "count": 8 }
      ],
      "byProvince": [
        { "id": 1, "name": "浙江省", "count": 23 }
      ],
      "byCategory": [
        { "id": 1, "name": "祭祀仪式", "count": 12 }
      ]
    }
  }
}
```

---

### 5.2 搜索建议

**GET** `/search/suggestions`

**查询参数：**
| 参数 | 类型 | 必填 | 说明 |
|-----|------|-----|------|
| q | string | 是 | 输入内容 |
| limit | number | 否 | 返回数量，默认10 |

**响应：**
```json
{
  "code": 0,
  "data": {
    "suggestions": [
      { "text": "立春祭祖", "type": "entry" },
      { "text": "立春", "type": "solarTerm" },
      { "text": "临安区", "type": "region" }
    ]
  }
}
```

---

### 5.3 获取聚合统计

**GET** `/search/aggregations`

**响应：**
```json
{
  "code": 0,
  "data": {
    "totalEntries": 5000,
    "bySolarTerm": [
      { "id": 1, "name": "立春", "count": 215 },
      { "id": 2, "name": "雨水", "count": 180 }
    ],
    "byProvince": [
      { "id": 1, "name": "浙江省", "count": 456 },
      { "id": 2, "name": "江苏省", "count": 389 }
    ],
    "byCategory": [
      { "id": 1, "name": "祭祀仪式", "count": 890 },
      { "id": 2, "name": "岁时节庆", "count": 756 }
    ],
    "byHeritageStatus": [
      { "status": "active", "name": "活跃传承", "count": 3200 },
      { "status": "endangered", "name": "濒危", "count": 800 }
    ]
  }
}
```

---

## 六、评论接口

### 6.1 获取条目评论

**GET** `/entries/:id/comments`

**查询参数：**
| 参数 | 类型 | 必填 | 说明 |
|-----|------|-----|------|
| sortBy | string | 否 | 排序：newest/hot |
| page | number | 否 | 页码 |
| pageSize | number | 否 | 每页数量 |

**响应：**
```json
{
  "code": 0,
  "data": {
    "list": [
      {
        "id": 1,
        "content": "评论内容...",
        "user": {
          "id": 1,
          "nickname": "用户昵称",
          "avatar": "https://..."
        },
        "likeCount": 12,
        "isFeatured": true,
        "userLiked": false,
        "replies": [
          {
            "id": 2,
            "content": "回复内容...",
            "user": { ... },
            "replyToUser": { "id": 1, "nickname": "用户昵称" },
            "likeCount": 3,
            "createdAt": "2024-01-15T11:00:00Z"
          }
        ],
        "replyCount": 5,
        "createdAt": "2024-01-15T10:00:00Z"
      }
    ],
    "pagination": { ... }
  }
}
```

---

### 6.2 发表评论

**POST** `/entries/:id/comments`

**请求头：** 需要 Authorization

**请求参数：**
```json
{
  "content": "评论内容",
  "parentId": null,  // 回复评论时填写父评论ID
  "replyToUserId": null  // 回复用户时填写
}
```

**响应：**
```json
{
  "code": 0,
  "message": "评论成功",
  "data": {
    "id": 123,
    "content": "评论内容",
    "createdAt": "2024-01-15T12:00:00Z"
  }
}
```

---

### 6.3 删除评论

**DELETE** `/comments/:id`

**请求头：** 需要 Authorization（仅评论作者或管理员）

**响应：**
```json
{
  "code": 0,
  "message": "删除成功"
}
```

---

### 6.4 点赞评论

**POST** `/comments/:id/like`

**请求头：** 需要 Authorization

**响应：**
```json
{
  "code": 0,
  "data": {
    "likeCount": 13,
    "userLiked": true
  }
}
```

---

### 6.5 取消点赞

**DELETE** `/comments/:id/like`

**请求头：** 需要 Authorization

**响应：**
```json
{
  "code": 0,
  "data": {
    "likeCount": 12,
    "userLiked": false
  }
}
```

---

### 6.6 举报评论

**POST** `/comments/:id/report`

**请求头：** 需要 Authorization

**请求参数：**
```json
{
  "reason": "inappropriate",
  "description": "详细说明"
}
```

**响应：**
```json
{
  "code": 0,
  "message": "举报已提交"
}
```

---

## 七、多媒体接口

### 7.1 获取上传凭证

**POST** `/media/upload-token`

**请求头：** 需要 Authorization

**请求参数：**
```json
{
  "entryId": 123,  // 可选，关联条目
  "filename": "image.jpg",
  "type": "image",  // image/video/audio
  "size": 1024000  // 文件大小（字节）
}
```

**响应：**
```json
{
  "code": 0,
  "data": {
    "uploadUrl": "https://minio.example.com/...",
    "mediaId": 456,
    "expiresIn": 3600
  }
}
```

---

### 7.2 确认上传完成

**POST** `/media/:id/confirm`

**请求头：** 需要 Authorization

**请求参数：**
```json
{
  "title": "图片标题",
  "description": "图片描述"
}
```

**响应：**
```json
{
  "code": 0,
  "data": {
    "id": 456,
    "url": "https://cdn.example.com/...",
    "thumbnailUrl": "https://cdn.example.com/..._thumb.jpg"
  }
}
```

---

### 7.3 删除多媒体

**DELETE** `/media/:id`

**请求头：** 需要 Authorization

**响应：**
```json
{
  "code": 0,
  "message": "删除成功"
}
```


---

## 八、基础数据接口

### 8.1 获取地域数据

**GET** `/regions`

**查询参数：**
| 参数 | 类型 | 必填 | 说明 |
|-----|------|-----|------|
| parentId | number | 否 | 父级ID，不传返回省份列表 |
| level | number | 否 | 层级：1省 2市 3县 4乡镇 |

**响应：**
```json
{
  "code": 0,
  "data": [
    { "id": 1, "name": "浙江省", "level": 1, "code": "330000" },
    { "id": 2, "name": "江苏省", "level": 1, "code": "320000" }
  ]
}
```

---

### 8.2 获取地域树

**GET** `/regions/tree`

**查询参数：**
| 参数 | 类型 | 必填 | 说明 |
|-----|------|-----|------|
| maxLevel | number | 否 | 最大层级，默认3（到县） |

**响应：**
```json
{
  "code": 0,
  "data": [
    {
      "id": 1,
      "name": "浙江省",
      "level": 1,
      "children": [
        {
          "id": 2,
          "name": "杭州市",
          "level": 2,
          "children": [
            { "id": 3, "name": "临安区", "level": 3 }
          ]
        }
      ]
    }
  ]
}
```

---

### 8.3 获取节气数据

**GET** `/solar-terms`

**响应：**
```json
{
  "code": 0,
  "data": [
    { "id": 1, "name": "立春", "order": 1, "typicalDate": "2月3-5日" },
    { "id": 2, "name": "雨水", "order": 2, "typicalDate": "2月18-20日" }
  ]
}
```

---

### 8.4 获取当前节气

**GET** `/solar-terms/current`

**响应：**
```json
{
  "code": 0,
  "data": {
    "current": { "id": 24, "name": "大寒", "order": 24 },
    "next": { "id": 1, "name": "立春", "order": 1, "daysUntil": 5 }
  }
}
```

---

### 8.5 获取分类数据

**GET** `/categories`

**响应：**
```json
{
  "code": 0,
  "data": [
    {
      "id": 1,
      "name": "祭祀仪式",
      "level": 1,
      "children": [
        { "id": 11, "name": "祖先祭祀", "level": 2 },
        { "id": 12, "name": "土地神祭祀", "level": 2 }
      ]
    },
    {
      "id": 2,
      "name": "岁时节庆",
      "level": 1,
      "children": [ ... ]
    }
  ]
}
```

---

### 8.6 获取标签列表

**GET** `/tags`

**查询参数：**
| 参数 | 类型 | 必填 | 说明 |
|-----|------|-----|------|
| keyword | string | 否 | 搜索关键词 |
| limit | number | 否 | 返回数量，默认50 |
| sortBy | string | 否 | 排序：usage/name |

**响应：**
```json
{
  "code": 0,
  "data": [
    { "id": 1, "name": "祭祖", "usageCount": 156 },
    { "id": 2, "name": "舞龙", "usageCount": 89 }
  ]
}
```

---

## 九、首页与推荐接口

### 9.1 获取首页数据

**GET** `/home`

**响应：**
```json
{
  "code": 0,
  "data": {
    "currentSolarTerm": {
      "id": 24,
      "name": "大寒",
      "entries": [ ... ]  // 当前节气相关条目，最多6个
    },
    "hotEntries": [ ... ],  // 热门条目，最多6个
    "newestEntries": [ ... ],  // 最新条目，最多6个
    "statistics": {
      "totalEntries": 5000,
      "totalContributors": 1200,
      "coveredRegions": 500
    }
  }
}
```

---

### 9.2 获取热门条目

**GET** `/entries/hot`

**查询参数：**
| 参数 | 类型 | 必填 | 说明 |
|-----|------|-----|------|
| period | string | 否 | 周期：week/month/year/all，默认week |
| limit | number | 否 | 数量，默认10 |

**响应：**
```json
{
  "code": 0,
  "data": [
    {
      "rank": 1,
      "id": 1,
      "title": "条目标题",
      "heatScore": 1256,
      "heatChange": 120,  // 相比上期变化
      ...
    }
  ]
}
```

---

### 9.3 获取节气条目

**GET** `/entries/by-solar-term/:solarTermId`

**查询参数：**
| 参数 | 类型 | 必填 | 说明 |
|-----|------|-----|------|
| page | number | 否 | 页码 |
| pageSize | number | 否 | 每页数量 |

**响应：** 同条目列表格式

---

### 9.4 获取附近条目

**GET** `/entries/nearby`

**查询参数：**
| 参数 | 类型 | 必填 | 说明 |
|-----|------|-----|------|
| latitude | number | 是 | 纬度 |
| longitude | number | 是 | 经度 |
| radius | number | 否 | 半径（公里），默认50 |
| limit | number | 否 | 数量，默认10 |

**响应：**
```json
{
  "code": 0,
  "data": [
    {
      "id": 1,
      "title": "条目标题",
      "distance": 12.5,  // 距离（公里）
      ...
    }
  ]
}
```

---

## 十、管理后台接口

### 10.1 获取待审核列表

**GET** `/admin/reviews`

**请求头：** 需要 Authorization（管理员/审核员）

**查询参数：**
| 参数 | 类型 | 必填 | 说明 |
|-----|------|-----|------|
| type | string | 否 | 类型：entry/revision |
| status | string | 否 | 状态：pending/approved/rejected |
| page | number | 否 | 页码 |
| pageSize | number | 否 | 每页数量 |

**响应：**
```json
{
  "code": 0,
  "data": {
    "list": [
      {
        "id": 1,
        "type": "entry",
        "entry": {
          "id": 123,
          "title": "条目标题",
          "author": { ... }
        },
        "status": "pending",
        "createdAt": "2024-01-15T10:00:00Z"
      }
    ],
    "pagination": { ... },
    "pendingCount": {
      "entry": 15,
      "revision": 8
    }
  }
}
```

---

### 10.2 审核通过

**POST** `/admin/reviews/:id/approve`

**请求头：** 需要 Authorization（管理员/审核员）

**请求参数：**
```json
{
  "comment": "审核意见（可选）"
}
```

**响应：**
```json
{
  "code": 0,
  "message": "审核通过"
}
```

---

### 10.3 审核拒绝

**POST** `/admin/reviews/:id/reject`

**请求头：** 需要 Authorization（管理员/审核员）

**请求参数：**
```json
{
  "comment": "拒绝原因"
}
```

**响应：**
```json
{
  "code": 0,
  "message": "已拒绝"
}
```

---

### 10.4 退回修改

**POST** `/admin/reviews/:id/revision`

**请求头：** 需要 Authorization（管理员/审核员）

**请求参数：**
```json
{
  "comment": "修改建议"
}
```

**响应：**
```json
{
  "code": 0,
  "message": "已退回"
}
```

---

### 10.5 获取举报列表

**GET** `/admin/reports`

**请求头：** 需要 Authorization（管理员）

**查询参数：**
| 参数 | 类型 | 必填 | 说明 |
|-----|------|-----|------|
| status | string | 否 | 状态：pending/resolved/ignored |
| targetType | string | 否 | 类型：entry/comment/user |
| page | number | 否 | 页码 |
| pageSize | number | 否 | 每页数量 |

**响应：**
```json
{
  "code": 0,
  "data": {
    "list": [
      {
        "id": 1,
        "reporter": { ... },
        "targetType": "entry",
        "targetId": 123,
        "reason": "inappropriate",
        "description": "详细说明",
        "status": "pending",
        "createdAt": "2024-01-15T10:00:00Z"
      }
    ],
    "pagination": { ... }
  }
}
```

---

### 10.6 处理举报

**POST** `/admin/reports/:id/handle`

**请求头：** 需要 Authorization（管理员）

**请求参数：**
```json
{
  "action": "resolve",  // resolve/ignore
  "result": "处理结果说明",
  "targetAction": "delete"  // 可选：对目标的操作 delete/hide/warn
}
```

**响应：**
```json
{
  "code": 0,
  "message": "处理成功"
}
```

---

### 10.7 获取数据统计

**GET** `/admin/statistics`

**请求头：** 需要 Authorization（管理员）

**查询参数：**
| 参数 | 类型 | 必填 | 说明 |
|-----|------|-----|------|
| startDate | string | 否 | 开始日期 |
| endDate | string | 否 | 结束日期 |

**响应：**
```json
{
  "code": 0,
  "data": {
    "overview": {
      "totalEntries": 5000,
      "totalUsers": 12000,
      "totalVotes": 50000,
      "totalComments": 8000
    },
    "today": {
      "newEntries": 15,
      "newUsers": 50,
      "newVotes": 200,
      "pageViews": 10000
    },
    "trends": {
      "entries": [
        { "date": "2024-01-01", "count": 10 },
        { "date": "2024-01-02", "count": 15 }
      ],
      "users": [ ... ],
      "pageViews": [ ... ]
    },
    "distribution": {
      "byProvince": [ ... ],
      "bySolarTerm": [ ... ],
      "byCategory": [ ... ]
    }
  }
}
```

---

### 10.8 用户管理

**GET** `/admin/users`

**请求头：** 需要 Authorization（管理员）

**查询参数：**
| 参数 | 类型 | 必填 | 说明 |
|-----|------|-----|------|
| keyword | string | 否 | 搜索昵称/邮箱 |
| role | string | 否 | 角色筛选 |
| status | string | 否 | 状态筛选 |
| page | number | 否 | 页码 |
| pageSize | number | 否 | 每页数量 |

**响应：** 用户列表

---

### 10.9 更新用户状态

**PUT** `/admin/users/:id/status`

**请求头：** 需要 Authorization（管理员）

**请求参数：**
```json
{
  "status": "muted",  // active/muted/banned
  "mutedUntil": "2024-02-01T00:00:00Z",  // 禁言时填写
  "reason": "原因说明"
}
```

**响应：**
```json
{
  "code": 0,
  "message": "更新成功"
}
```

---

### 10.10 更新用户角色

**PUT** `/admin/users/:id/role`

**请求头：** 需要 Authorization（管理员）

**请求参数：**
```json
{
  "role": "reviewer"  // user/reviewer/admin
}
```

**响应：**
```json
{
  "code": 0,
  "message": "更新成功"
}
```

---

## 十一、接口汇总

| 模块 | 接口数量 | MVP必须 |
|-----|---------|--------|
| 认证 | 6 | 4 |
| 用户 | 9 | 5 |
| 条目 | 12 | 8 |
| 搜索 | 3 | 2 |
| 评论 | 6 | 0 (P1) |
| 多媒体 | 3 | 2 |
| 基础数据 | 6 | 4 |
| 首页推荐 | 4 | 2 |
| 管理后台 | 10 | 6 |
| **合计** | **59** | **33** |
