# API 接口规范

> 所有接口统一前缀 `/api`，统一响应格式，HTTPS + JWT 鉴权。

## 1. 统一响应格式

### 成功
```json
{
  "code": 0,
  "message": "ok",
  "data": { ... }
}
```

### 失败
```json
{
  "code": 100001,
  "message": "用户不存在",
  "data": null
}
```

## 2. 错误码

| 段 | 含义 |
|----|------|
| 0   | 成功 |
| 1xxxxx | 用户/鉴权 |
| 2xxxxx | 寺庙/签文/商品 |
| 3xxxxx | 订单/支付 |
| 4xxxxx | AI/合规 |
| 5xxxxx | 系统 |

| Code | 含义 |
|------|------|
| 0 | 成功 |
| 100001 | 未登录 |
| 100002 | token 无效 |
| 100003 | 无权限 |
| 200001 | 寺庙不存在 |
| 200002 | 签文不存在 |
| 200003 | 商品已下架 |
| 300001 | 订单创建失败 |
| 300002 | 订单状态不允许此操作 |
| 400001 | 内容包含敏感词 |
| 400002 | AI 服务不可用 |
| 500000 | 系统错误 |

## 3. 鉴权

请求头：
```
Authorization: Bearer <jwt>
```

JWT payload:
```json
{
  "userId": "u_xxx",
  "role": "user",
  "iat": 1700000000,
  "exp": 1700003600
}
```

## 4. 接口列表

### 4.1 用户端

#### 4.1.1 微信登录（mock）
```
POST /api/auth/wechat-login
Body: { "code": "wx_code" }
Resp: { "token": "...", "user": {...} }
```

#### 4.1.2 当前用户
```
GET /api/auth/me
```

#### 4.1.3 寺庙列表
```
GET /api/temples?city=杭州&page=1&pageSize=20
Resp: {
  "list": [{ id, name, coverImage, address, city }],
  "total": 100
}
```

#### 4.1.4 寺庙详情
```
GET /api/temples/:id
Resp: { id, name, description, address, longitude, latitude, coverImage, spots: [...] }
```

#### 4.1.5 抽签
```
POST /api/fortunes/draw
Body: { "templeId"?: "t_001", "userQuestion"?: "想问问事业" }
Resp: {
  "fortune": { id, serialNo, level, title, poem, interpretation, source },
  "aiInterpretation": "..."  // 可选
}
```
> 注意：返回的 `fortune` 是**随机**抽出的签文（模拟线下抽签），不是"算命"。

#### 4.1.6 签文详情
```
GET /api/fortunes/:id
```

#### 4.1.7 AI 解读
```
POST /api/ai/interpret
Body: { "fortuneId": "f_001", "userQuestion": "..." }
Resp: { "text": "...", "citations": ["《易经·乾》"] }
```

#### 4.1.8 商品列表
```
GET /api/offerings/products?templeId=xxx&category=incense
```

#### 4.1.9 创建订单
```
POST /api/offerings/orders
Headers: Idempotency-Key: <uuid>
Body: {
  "templeId": "t_001",
  "items": [{ "productId": "p_001", "quantity": 1 }],
  "blessing": "愿家人平安"
}
Resp: { "orderId": "o_xxx", "orderNo": "..." }
```

#### 4.1.10 订单详情
```
GET /api/offerings/orders/:id
```

#### 4.1.11 模拟支付
```
POST /api/offerings/orders/:id/pay
Body: { "method": "wechat" }
Resp: { "status": "paid" }
```

### 4.2 管理端（需 temple_admin / platform_admin 角色）

#### 4.2.1 寺庙商品管理
```
GET    /api/admin/products?templeId=xxx
POST   /api/admin/products
PATCH  /api/admin/products/:id
DELETE /api/admin/products/:id
```

#### 4.2.2 订单处理
```
GET  /api/admin/orders?status=paid
POST /api/admin/orders/:id/fulfill
Body: { "proofImages": ["url1","url2"] }
```

#### 4.2.3 签文库管理
```
GET    /api/admin/fortunes?templeId=xxx
POST   /api/admin/fortunes
PATCH  /api/admin/fortunes/:id
```

## 5. 分页参数

```
?page=1&pageSize=20
```
返回：
```json
{ "list": [...], "total": 100, "page": 1, "pageSize": 20 }
```

## 6. 限流

- 匿名：60 req/min
- 登录：300 req/min
- AI 解读：10 req/min（高成本）

