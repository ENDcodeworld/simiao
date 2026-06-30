# API 接口快速参考

> 完整文档请参考 `docs/04-API接口规范.md`

## 基础信息

- Base URL: `http://localhost:3000/api`
- 认证方式: Bearer Token（部分接口）
- 响应格式: `{ code: number, msg: string, data: any }`

## 认证

### 管理员登录
```
POST /admin/login
Content-Type: application/json

{
  "username": "admin",
  "password": "admin123456"
}
```

演示登录（开发用）:
```
POST /admin/login
{ "code": "platform" | "admin" | "staff" }
```

### 微信登录（演示）
```
POST /auth/wechat-login
{ "code": "demo" }
```

### 获取当前用户
```
GET /auth/me
Authorization: Bearer <token>
```

## 寺庙

### 获取寺庙列表
```
GET /temples?city=杭州&page=1&pageSize=10
```

### 获取寺庙详情
```
GET /temples/:id
```

## 签文

### 抽签
```
POST /fortunes/draw
{
  "templeId": "t_lingyin",
  "userQuestion": "事业发展如何？"
}
```

### 获取签文详情
```
GET /fortunes/:id
```

## AI 解读

### AI 解签（流式）
```
POST /ai/stream
Content-Type: application/json

{
  "fortuneId": "xxx",
  "question": "事业发展如何？",
  "stream": true
}
```

### AI 解签（非流式）
```
POST /ai/interpret
{
  "fortuneId": "xxx",
  "question": "..."
}
```

## 商品与订单

### 获取寺庙商品
```
GET /offerings/products?templeId=t_lingyin
```

### 创建订单
```
POST /offerings/orders
Authorization: Bearer <token>
{
  "templeId": "t_lingyin",
  "items": [{ "productId": "xxx", "quantity": 1 }],
  "blessing": "愿平安喜乐"
}
```

### 订单列表
```
GET /offerings/orders
Authorization: Bearer <token>
```

### 订单详情
```
GET /offerings/orders/:id
Authorization: Bearer <token>
```

### 支付（演示）
```
POST /offerings/orders/:id/pay
Authorization: Bearer <token>
```

## 日历

### 获取事件列表
```
GET /calendar/events?month=2024-01
```

### 订阅提醒
```
POST /calendar/reminders
Authorization: Bearer <token>
{
  "eventId": "xxx",
  "daysBefore": 1
}
```

### 我的提醒
```
GET /calendar/reminders
Authorization: Bearer <token>
```

## 管理后台

### 仪表盘
```
GET /admin/dashboard
Authorization: Bearer <admin_token>
```

### 订单管理
```
GET /admin/orders?status=paid
Authorization: Bearer <admin_token>
```

### 订单操作
```
PUT /admin/orders/:id
Authorization: Bearer <admin_token>
{ "status": "fulfilled" }
```

### 商品管理
```
GET    /admin/products
POST   /admin/products
PUT    /admin/products/:id
DELETE /admin/products/:id
Authorization: Bearer <admin_token>
```

### 财务管理
```
GET /admin/finance
Authorization: Bearer <admin_token>
```

### 人员管理
```
GET /admin/staff
Authorization: Bearer <admin_token>
```

### 日历管理
```
GET    /admin/calendar/events
POST   /admin/calendar/events
PUT    /admin/calendar/events/:id
DELETE /admin/calendar/events/:id
Authorization: Bearer <admin_token>
```

## 错误码

| 错误码 | 说明 |
|--------|------|
| 0 | 成功 |
| 100001 | 未登录 |
| 100002 | 登录参数错误 |
| 100003 | 无权限 |
| 500000 | 参数错误 |
| 500001 | 资源不存在 |
| 500002 | 操作失败 |
