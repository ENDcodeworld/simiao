# 数字寺庙 SaaS

> 为寺庙、宫观等传统文化机构打造的数字化经营平台。
> **弘扬文化、便民利民、商业可持续**。不参与任何封建迷信活动。

[![GitHub license](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-14-000000?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-5.10-2D3748?logo=prisma)](https://www.prisma.io/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?logo=tailwind-css)](https://tailwindcss.com/)

## 🌟 项目简介

数字寺庙 SaaS 是一套面向传统文化机构的数字化解决方案，涵盖线上祈福、AI 文化解读、寺庙导览、经营管理等功能。我们致力于用科技赋能传统文化，让传统文化在数字时代焕发新生。

### ✨ 核心特性

- 🎋 **抽签解签**：扫码抽签 + 文化典籍释义 + AI 深度解读
- 🏛️ **寺庙导览**：景点介绍、导航指引、VR/AR 导览（可扩展）
- 🕯️ **在线祈福**：请香、供灯、祈福带等线上供养服务
- 📅 **佛历日历**：农历、节气、佛教节日、传统节日提醒
- 👴 **适老模式**：大字体、高对比度、语音朗读、简化操作
- 🛠️ **SaaS 管理后台**：订单管理、商品管理、财务管理、人员管理
- 🤖 **AI 智能解读**：可插拔 LLM 架构，支持多家大模型
- 🔒 **三层合规防护**：输入过滤 + 系统提示护栏 + 输出审核

## 📁 项目结构

```
数字寺庙/
├── docs/                    # 项目文档（12 份详细文档）
│   ├── 01-项目概述.md
│   ├── 02-技术架构.md
│   ├── 03-数据库设计.md
│   ├── 04-API接口规范.md
│   ├── 05-合规边界指南.md
│   ├── 06-Web端开发.md
│   ├── 07-Android端开发.md
│   ├── 08-后端开发.md
│   ├── 09-AI解读模块.md
│   ├── 10-部署运维.md
│   ├── 11-开发计划.md
│   └── 12-测试验收.md
├── web/                     # Web 端 + 后端 API（Next.js 14）
│   ├── app/                 # App Router 页面
│   ├── components/          # React 组件
│   ├── lib/                 # 工具库（AI、合规、数据库等）
│   ├── prisma/              # Prisma Schema + migrations + seed
│   ├── public/              # 静态资源
│   └── tests/               # 单元测试
├── android/                 # Android 端（Kotlin + Jetpack Compose）
│   └── app/src/main/
│       ├── java/com/temple/app/
│       └── res/
├── docker/                  # Docker 配置
├── .github/workflows/       # GitHub Actions CI/CD
└── README.md
```

## 🚀 快速开始

### 环境要求

- Node.js >= 18.17.0
- npm >= 9.0.0
- Java 17+（Android 开发）
- Android Studio（Android 开发）

### Web 端 + 后端 API

```bash
# 1. 克隆项目
git clone git@github.com:ENDcodeworld/simiao.git
cd simiao

# 2. 进入 web 目录
cd web

# 3. 配置环境变量
cp .env.example .env
# 编辑 .env 文件，配置数据库、JWT 密钥、LLM API 等

# 4. 安装依赖
npm install

# 5. 初始化数据库
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed

# 6. 启动开发服务器
npm run dev
# 访问 http://localhost:3000
```

### Android 端

```bash
cd android

# 使用 Gradle 构建
./gradlew :app:assembleDebug

# 安装到设备
# adb install app/build/outputs/apk/debug/app-debug.apk
```

> 💡 **提示**：Android 模拟器访问宿主机用 `10.0.2.2`，真机请改成局域网 IP。

### Docker 部署

```bash
# 使用 docker-compose 一键启动
docker-compose up -d

# 访问 http://localhost:3000
```

## 🔑 演示账号

运行 `npx prisma db seed` 后，系统会自动创建以下演示账号：

| 角色 | 账号 ID | 密码 | 用途 |
|------|---------|------|------|
| 体验用户 | `u_demo` | - | 微信登录 `code=demo` 落到此用户 |
| 平台管理员 | `u_admin` | `admin123456` | 管理后台超级管理员 |
| 寺庙管理员 | `u_temple` | `temple123456` | 灵隐寺管理员 |

> 🔐 管理员登录入口：`/admin/login`

## 🧪 测试

```bash
# 单元测试
npm run test

# AI 红队测试（合规性测试）
npm run redteam          # 使用 mock provider
npm run redteam:openai   # 使用 OpenAI
npm run redteam:qwen     # 使用通义千问

# 代码检查
npm run lint

# 类型检查 + 构建
npm run build
```

## 📚 文档导航

完整文档请查看 [`docs/`](docs/) 目录：

- **入门必读**：[01-项目概述.md](docs/01-项目概述.md) → [02-技术架构.md](docs/02-技术架构.md)
- **开发指南**：[06-Web端开发.md](docs/06-Web端开发.md) / [07-Android端开发.md](docs/07-Android端开发.md)
- **API 参考**：[04-API接口规范.md](docs/04-API接口规范.md)
- **数据库**：[03-数据库设计.md](docs/03-数据库设计.md)
- **AI 模块**：[09-AI解读模块.md](docs/09-AI解读模块.md)
- **合规必读**：[05-合规边界指南.md](docs/05-合规边界指南.md)
- **部署运维**：[10-部署运维.md](docs/10-部署运维.md)

## ⚖️ 合规边界

本项目**第一红线**就是合规。所有功能严格按照 [docs/05-合规边界指南.md](docs/05-合规边界指南.md) 实施：

### ✅ 我们做什么

- 文化典籍展示与解读
- 传统人文关怀与心理疏导
- 寺庙文化传播与推广
- 在线供养与祈福（文化象征意义）
- 佛历、节气、传统节日查询

### ❌ 我们不做什么

- 算命、占卜、预测未来
- 转运、化解、改运
- 封建迷信活动
- 虚假宣传与诱导消费

### 🛡️ 技术防护

技术上做了三层防护：

1. **前端层**：用户输入提示 + 关键词拦截
2. **后端层**：`lib/compliance.ts` 硬敏感词正则过滤
3. **AI 层**：强 System Prompt 护栏 + 输出再过滤 + 红队测试

## 🤝 贡献指南

我们欢迎各种形式的贡献！请阅读 [CONTRIBUTING.md](CONTRIBUTING.md) 了解详情。

### 开发流程

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

### 代码规范

- 使用 TypeScript 编写，遵循 `tsconfig.json` 配置
- Web 端遵循 Next.js 最佳实践
- 代码提交遵循 Conventional Commits 规范
- 确保所有测试通过

## 🛠️ 技术栈

### Web 端 + 后端

| 技术 | 版本 | 用途 |
|------|------|------|
| Next.js | 14.1 | 全栈框架（App Router） |
| React | 18.2 | UI 库 |
| TypeScript | 5.3 | 类型安全 |
| Tailwind CSS | 3.4 | 样式框架 |
| Prisma | 5.10 | ORM |
| SQLite | - | 开发数据库 |
| PostgreSQL | - | 生产数据库 |
| Vitest | 1.3 | 单元测试 |
| Zod | 3.22 | 参数校验 |

### Android 端

| 技术 | 用途 |
|------|------|
| Kotlin | 开发语言 |
| Jetpack Compose | 声明式 UI |
| Hilt | 依赖注入 |
| Retrofit | 网络请求 |
| ML Kit | 扫码识别 |

## 📄 许可证

本项目采用 MIT 许可证 - 详见 [LICENSE](LICENSE) 文件。

> ⚠️ **免责声明**：本项目仅用于学习与产品演示。商业使用请联系作者，并确保遵守当地法律法规。所有功能均以文化传播为目的，不涉及任何封建迷信活动。

## 📮 联系方式

- 项目地址：[GitHub - ENDcodeworld/simiao](https://github.com/ENDcodeworld/simiao)
- 问题反馈：[Issues](https://github.com/ENDcodeworld/simiao/issues)

---

🙏 愿文化传承不息，愿科技向善而行。
