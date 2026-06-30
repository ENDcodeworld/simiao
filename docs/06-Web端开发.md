# Web 端开发文档

> 路径：`web/`。Next.js 14 App Router + TypeScript + Tailwind CSS。

## 0. 启动

```bash
cd web
npm install
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
npm run dev    # http://localhost:3000
```

## 1. 路由规划

| 路径 | 页面 | 鉴权 |
|------|------|------|
| `/` | 首页（搜索 + 推荐寺庙） | 否 |
| `/temples` | 寺庙列表 | 否 |
| `/temples/[id]` | 寺庙详情 + 导览 | 否 |
| `/fortune/draw` | 在线抽签 | 否 |
| `/fortune/[id]` | 签文详情 + AI 解读 | 否 |
| `/ai` | AI 文化解读 | 否 |
| `/offerings` | 供奉首页 | 否 |
| `/offerings/[templeId]` | 选品 | 否 |
| `/offerings/checkout` | 下单 | 是 |
| `/offerings/orders` | 我的订单 | 是 |
| `/offerings/orders/[id]` | 订单详情 | 是 |
| `/me` | 个人中心 | 是 |
| `/admin` | 管理后台首页 | 是（admin） |
| `/admin/products` | 商品管理 | 是（temple_admin） |
| `/admin/orders` | 订单处理 | 是（temple_admin） |
| `/admin/fortunes` | 签文库 | 是（platform_admin） |

## 2. 关键页面流程

### 2.1 首页
- 顶部 Logo + 搜索 + 城市切换
- 滚动 Banner：3 张文化类活动图（不出现任何"灵验""转运"字样）
- 快捷入口：解签、寺庙、供奉、解读
- 推荐寺庙卡片

### 2.2 抽签页
1. 用户可输入困惑（**非必须**）
2. 点击"开始抽签" → 动画 3 秒
3. 调 `POST /api/fortunes/draw` → 展示签文
4. 引导：查看文化解读 / AI 解读 / 请香

### 2.3 AI 解读页
- 输入框（带字数限制 + 敏感词前置提示）
- 提交 → 加载态 → 卡片展示
- 卡片底部："本解读仅作文化参考，不构成决策建议"

### 2.4 供奉下单
1. 选品 → 购物车
2. 选数量 + 祈福语
3. 提交 → 调 `POST /api/offerings/orders`（含 Idempotency-Key）
4. 跳支付（mock）
5. 支付完成 → 订单详情

### 2.5 寺庙导览
- 顶部大图 + 名字 + 简介
- Tab：简介 / 景点 / 地图 / 供奉
- 景点列表：图 + 名称 + 简介 + 语音按钮

## 3. 公共组件

| 组件 | 路径 | 作用 |
|------|------|------|
| `<AppShell>` | `components/AppShell.tsx` | 顶部 + 底部 Tab Bar |
| `<TempleCard>` | `components/TempleCard.tsx` | 寺庙卡片 |
| `<FortuneCard>` | `components/FortuneCard.tsx` | 签文卡片 |
| `<OfferingSheet>` | `components/OfferingSheet.tsx` | 商品弹层 |
| `<ComplianceNotice>` | `components/ComplianceNotice.tsx` | 合规提示 |
| `<QRCodeScanner>` | `components/QRCodeScanner.tsx` | 二维码扫描（html5-qrcode） |

## 4. 状态管理

- **优先用 RSC + Server Actions**（数据直接走服务端，少发请求）
- 客户端状态用 React `useState` / `useReducer`
- 跨页用 `Zustand`，仅在需要时（购物车）

## 5. 样式系统

- Tailwind CSS 3
- 主题色：寺庙红 `#8B1A1A` + 暖金 `#C9A96E` + 米白 `#F8F4EC` + 墨黑 `#1A1A1A`
- 字体：思源宋体（标题）+ 系统无衬线（正文）
- 圆角：8px / 16px 两档
- 阴影：极淡，强调留白

## 6. API 客户端封装

`lib/api.ts`：

```typescript
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
  })
  const json = await res.json()
  if (json.code !== 0) throw new ApiError(json.code, json.message)
  return json.data
}
```

## 7. SEO 与性能

- 每页 `<Metadata>` 配置
- 关键内容用 Server Component，首屏直出
- 图片用 `next/image`
- 字体 `next/font` 注入思源宋体

## 8. 移动端适配

- 设计稿基准 375px
- Tailwind `sm:` 640 / `md:` 768 / `lg:` 1024 / `xl:` 1280
- 关键交互：底部 Tab Bar 固定

