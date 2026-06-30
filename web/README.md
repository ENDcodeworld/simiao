# 数字寺庙 · Web 端

> Next.js 14 + TypeScript + Tailwind CSS + Prisma

## 启动

```bash
cp .env.example .env
npm install
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
npm run dev
# http://localhost:3000
```

## 目录

- `app/` —— 页面与 API 路由
- `components/` —— 公共组件
- `lib/` —— 工具、DB、鉴权、合规、AI 适配器
- `prisma/` —— Schema 与种子

## 默认账户

种子数据自动创建：

| 角色 | userId | 用途 |
|------|--------|------|
| 体验用户 | `u_demo` | 登录时 `code=demo` 落到此用户 |
| 平台管理员 | `u_admin` | 管理后台 |
| 寺庙管理员 | `u_temple` | 灵隐寺管理员 |

## API 速览

详见 [docs/04-API接口规范.md](../docs/04-API接口规范.md)

- `POST /api/auth/wechat-login` —— 登录（演示用 `code=demo`）
- `GET  /api/temples` —— 寺庙列表
- `GET  /api/temples/:id` —— 寺庙详情
- `POST /api/fortunes/draw` —— 抽签
- `POST /api/ai/interpret` —— AI 解读
- `GET  /api/offerings/products` —— 商品列表
- `POST /api/offerings/orders` —— 创建订单
- `POST /api/offerings/orders/:id/pay` —— 模拟支付

## 合规

所有用户输入都会过 `lib/compliance.ts` 敏感词过滤。
LLM 输出也会再过滤一次。所有商品/文案由平台运营人工审核。

## 部署

详见 [docs/10-部署运维.md](../docs/10-部署运维.md)
