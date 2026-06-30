# 部署指南

> 完整文档请参考 `docs/10-部署运维.md`

## 快速部署

### 方式一：Docker Compose（推荐）

```bash
# 1. 克隆项目
git clone git@github.com:ENDcodeworld/simiao.git
cd simiao

# 2. 配置环境变量
cp web/.env.example web/.env
# 编辑 .env，设置 JWT_SECRET、数据库连接等

# 3. 启动服务
docker-compose up -d

# 4. 访问应用
# http://localhost:3000
```

### 方式二：Node.js 直接部署

```bash
# 1. 安装 Node.js 18+
# 2. 进入 web 目录
cd web

# 3. 安装依赖
npm ci

# 4. 配置环境变量
cp .env.example .env
# 编辑 .env

# 5. 初始化数据库
npx prisma generate
npx prisma migrate deploy
npx prisma db seed

# 6. 构建
npm run build

# 7. 启动（使用 pm2 或 systemd）
npm start
```

### 方式三：Vercel 部署

1. Fork 本仓库
2. 在 Vercel 中导入项目
3. 配置环境变量：
   - `DATABASE_URL`（建议使用 PostgreSQL）
   - `JWT_SECRET`
   - `LLM_PROVIDER`
   - 其他可选配置
4. 部署

## 环境变量配置

### 必填项

| 变量 | 说明 | 示例 |
|------|------|------|
| `DATABASE_URL` | 数据库连接字符串 | `file:./dev.db` |
| `JWT_SECRET` | JWT 签名密钥（生产环境务必修改） | `your-secret-key-here` |

### AI 配置（可选）

| 变量 | 说明 |
|------|------|
| `LLM_PROVIDER` | AI 提供商：`mock` / `openai` / `qwen` |
| `OPENAI_API_KEY` | OpenAI API Key |
| `OPENAI_BASE_URL` | OpenAI 兼容接口地址 |
| `DASHSCOPE_API_KEY` | 阿里 DashScope API Key（通义千问） |
| `DASHSCOPE_BASE_URL` | DashScope 接口地址 |

### 其他配置

| 变量 | 说明 | 默认值 |
|------|------|--------|
| `NEXT_PUBLIC_APP_NAME` | 应用名称 | 数字寺庙 |
| `NEXT_PUBLIC_APP_URL` | 应用 URL | - |

## 生产环境建议

### 1. 数据库

- 开发环境：SQLite（默认）
- 生产环境：PostgreSQL（推荐）

```env
# PostgreSQL 示例
DATABASE_URL="postgresql://user:password@localhost:5432/simiao?schema=public"
```

### 2. 安全配置

- 务必修改 `JWT_SECRET` 为强随机字符串
- 配置 HTTPS
- 设置正确的 CORS 策略
- 定期备份数据库

### 3. 性能优化

- 启用 CDN 加速静态资源
- 配置 Redis 缓存（如需）
- 数据库连接池配置
- 使用 PM2 或 systemd 管理进程

### 4. 监控与日志

- 配置应用日志收集
- 监控数据库性能
- 设置错误告警
- 定期检查 AI 合规性

## 演示账号

部署后运行 `npx prisma db seed` 初始化演示数据：

| 角色 | 用户名 | 密码 |
|------|--------|------|
| 平台管理员 | `admin` | `admin123456` |
| 寺庙管理员 | `temple` | `temple123456` |
| 灵隐寺管理员 | `lingyin` | `temple123456` |
| 体验用户 | - | 微信 code=`demo` |

> ⚠️ 生产环境请务必删除或修改演示账号！

## 升级指南

```bash
# 1. 拉取最新代码
git pull origin main

# 2. 安装依赖
cd web
npm ci

# 3. 数据库迁移
npx prisma migrate deploy

# 4. 重新构建
npm run build

# 5. 重启服务
pm2 restart simiao  # 或 systemctl restart simiao
```

## 常见问题

### Q: 数据库迁移失败怎么办？

A: 检查 `DATABASE_URL` 是否正确，数据库是否可访问。如果是全新部署，可以先运行 `npx prisma db push` 快速创建表结构。

### Q: AI 解读不工作？

A: 检查 `LLM_PROVIDER` 和对应的 API Key 配置。默认使用 `mock` 模式，会返回模拟数据用于演示。

### Q: 如何接入微信支付？

A: 目前支付接口为演示模式。生产环境需要：
1. 申请微信支付商户号
2. 配置支付密钥和证书
3. 实现 `/offerings/orders/:id/pay` 接口的真实支付逻辑
4. 添加支付回调接口

## 技术支持

- 项目地址：[GitHub - ENDcodeworld/simiao](https://github.com/ENDcodeworld/simiao)
- 问题反馈：[Issues](https://github.com/ENDcodeworld/simiao/issues)
