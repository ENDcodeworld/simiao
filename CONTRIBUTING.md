# 贡献指南

首先，感谢您考虑为数字寺庙 SaaS 项目做贡献！我们欢迎各种形式的贡献，包括但不限于：

- 🐛 报告 Bug
- 💡 提出新功能建议
- 📝 改进文档
- 💻 提交代码修复或新功能
- 🎨 优化 UI/UX 设计
- ✅ 完善测试用例

## 行为准则

参与本项目时，请遵循以下行为准则：

- 尊重他人，保持友善和专业的态度
- 接受不同的观点和经验
- 专注于对社区最有利的事情
- 对其他贡献者有同理心

## 如何贡献

### 1. 报告 Bug

如果您发现了 Bug，请在 [Issues](https://github.com/ENDcodeworld/simiao/issues) 中创建一个新 issue，并包含以下信息：

- **标题**：清晰描述问题
- **描述**：详细描述问题现象
- **复现步骤**：如何重现该问题
- **预期行为**：您期望的正确行为
- **实际行为**：实际发生的情况
- **环境信息**：操作系统、浏览器/设备、项目版本等
- **截图/录屏**：如果适用，请提供截图或录屏

### 2. 提出功能建议

我们欢迎新功能建议！请在 [Issues](https://github.com/ENDcodeworld/simiao/issues) 中创建一个新 issue，使用 "Feature Request" 标签，并包含：

- 功能描述：您希望添加什么功能
- 使用场景：这个功能解决了什么问题
- 实现思路：您对如何实现这个功能的想法（可选）
- 替代方案：您考虑过的其他方案（可选）

### 3. 贡献代码

#### 开发环境设置

```bash
# 1. Fork 并克隆仓库
git clone git@github.com:ENDcodeworld/simiao.git
cd simiao

# 2. 安装依赖
cd web
npm install

# 3. 设置环境变量
cp .env.example .env

# 4. 初始化数据库
npx prisma generate
npx prisma migrate dev
npx prisma db seed

# 5. 启动开发服务器
npm run dev
```

#### 开发流程

1. **创建分支**：从 `main` 分支创建一个新分支
   ```bash
   git checkout -b feature/your-feature-name
   # 或
   git checkout -b fix/your-bug-fix
   ```

2. **编写代码**：
   - 遵循项目的代码风格和规范
   - 添加必要的注释（中文或英文均可）
   - 确保代码符合 TypeScript 类型检查

3. **运行测试**：
   ```bash
   # 单元测试
   npm run test
   
   # 类型检查 + 构建
   npm run build
   
   # 代码检查
   npm run lint
   ```

4. **提交更改**：
   - 使用 [Conventional Commits](https://www.conventionalcommits.org/) 规范
   - 提交信息格式：`type(scope): description`
   
   **类型（type）**：
   - `feat`：新功能
   - `fix`：Bug 修复
   - `docs`：文档更新
   - `style`：代码格式（不影响功能）
   - `refactor`：重构（既不修复 bug 也不添加功能）
   - `test`：测试相关
   - `chore`：构建/工具相关
   
   **示例**：
   ```
   feat(ai): add streaming support for Qwen provider
   fix(compliance): handle edge case in sensitive word filter
   docs(readme): update docker deployment instructions
   ```

5. **推送到您的 Fork**：
   ```bash
   git push origin feature/your-feature-name
   ```

6. **创建 Pull Request**：
   - 标题清晰描述更改内容
   - 在描述中详细说明更改的内容和原因
   - 关联相关的 issue（如有）
   - 确保所有 CI 检查通过

#### Pull Request 审核流程

1. 提交 PR 后，维护者会尽快审核
2. 可能会要求您进行一些修改
3. 审核通过后，PR 将被合并

## 代码规范

### TypeScript / JavaScript

- 使用 TypeScript 编写，避免使用 `any` 类型
- 使用函数式组件和 Hooks
- 文件命名：组件使用 PascalCase，工具函数使用 camelCase
- 导入顺序：第三方库 → 内部组件 → 样式

### CSS / Tailwind

- 使用 Tailwind CSS 工具类
- 遵循设计系统中定义的颜色和间距
- 避免使用内联样式

### React

- 优先使用 Server Components
- Client Components 顶部添加 `'use client'` 指令
- 使用 TypeScript 定义 Props 类型
- 保持组件的单一职责

### 数据库 / Prisma

- 修改 Schema 后运行 `prisma migrate dev`
- 使用 Prisma Client 进行数据库操作
- 重要数据变更需要编写迁移脚本

## 合规要求

⚠️ **重要**：所有贡献必须遵守合规边界指南：

1. **不涉及封建迷信内容**：不得添加算命、占卜、预测等功能
2. **文化导向**：所有内容应以文化传播为目的
3. **三层防护**：涉及用户输入和 AI 输出的功能必须通过合规过滤
4. **内容审核**：新增内容需经过合规性审查

如有疑问，请先在 Issue 中讨论。

## 文档贡献

改进文档也是非常有价值的贡献！您可以：

- 修正错别字或语法错误
- 补充缺失的文档
- 改进文档结构和可读性
- 添加更多示例代码
- 翻译文档（如果需要）

文档位于 `docs/` 目录下。

## 问题与帮助

如果您在贡献过程中遇到问题：

1. 先查看 [现有 Issues](https://github.com/ENDcodeworld/simiao/issues) 是否有相关问题
2. 如果没有，创建一个新的 Issue 并详细描述您的问题
3. 您也可以在 Discussions 中与社区交流

## 致谢

感谢所有为这个项目做出贡献的人！每一份贡献都很重要。

---

🙏 愿文化传承不息，愿科技向善而行。
