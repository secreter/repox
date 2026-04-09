# repox

AI 驱动的仓库助手 CLI —— 《AI 时代的 CLI 工具开发实战》配套项目。

## 功能

```bash
repox init                    # 交互式初始化项目配置
repox scan                    # 扫描仓库，生成项目画像
repox config get/set/list     # 配置管理
repox login / logout / whoami # GitHub OAuth 登录
repox explain <file>          # AI 解读代码
repox commit                  # AI 生成 commit message
repox review [--staged]       # AI Code Review
repox changelog               # AI 生成 CHANGELOG
repox deps check              # 依赖版本检查
repox deps audit              # 依赖安全审计
repox doctor                  # 环境健康检查
repox plugin install/list     # 插件管理
```

## 快速开始

```bash
# 安装依赖
npm install

# 开发模式运行
npm run dev -- --help
npm run dev -- scan --format json
npm run dev -- doctor

# 运行测试
npm test

# 构建
npm run build
```

## 配置

repox 支持三层配置（优先级从低到高）：

1. **默认值** — 内置合理默认
2. **全局配置** — `~/.config/repox/config.json`
3. **项目配置** — `.repoxrc` / `.repoxrc.json`
4. **环境变量** — `REPOX_AI_API_KEY` / `REPOX_AI_MODEL` / `GITHUB_TOKEN`
5. **命令行参数** — `--verbose` / `--debug` / `--format`

```bash
# 配置 AI API Key（火山引擎豆包）
repox config set ai.apiKey <your-key>

# 或通过环境变量
export REPOX_AI_API_KEY=<your-key>
```

## 技术栈

- **运行时**: Node.js >= 18
- **语言**: TypeScript
- **CLI 框架**: Commander.js
- **交互**: @inquirer/prompts
- **输出**: chalk + cli-table3
- **AI**: OpenAI SDK（兼容火山引擎豆包）
- **测试**: Vitest
- **构建**: esbuild

## 项目结构

```
src/
├── index.ts            # 入口
├── cli.ts              # Commander 命令注册
├── commands/           # 各子命令实现
│   ├── init.ts
│   ├── scan.ts
│   ├── config.ts
│   ├── auth.ts
│   ├── explain.ts
│   ├── commit.ts
│   ├── review.ts
│   ├── changelog.ts
│   ├── deps.ts
│   ├── doctor.ts
│   └── plugin.ts
├── core/               # 核心模块
│   ├── logger.ts       # 日志
│   ├── error.ts        # 错误处理
│   ├── config.ts       # 配置管理
│   ├── auth.ts         # 认证
│   ├── api-client.ts   # HTTP 客户端
│   ├── ai.ts           # AI/LLM
│   ├── scanner.ts      # 仓库扫描
│   └── plugin-manager.ts
└── utils/
    ├── git.ts          # Git 操作
    └── format.ts       # 输出格式化
```

## 配套教程

本项目是《AI 时代的 CLI 工具开发实战》的配套代码，每章对应 `examples/` 下的一个代码目录：

| 章节 | 代码目录 | 内容 |
|------|----------|------|
| 第 1 章 | [`examples/chapter-01`](./examples/chapter-01) | 从浏览器到终端 |
| 第 2 章 | [`examples/chapter-02`](./examples/chapter-02) | 命令设计的艺术 |
| 第 3 章 | [`examples/chapter-03`](./examples/chapter-03) | 交互式体验 |
| 第 4 章 | [`examples/chapter-04`](./examples/chapter-04) | 输出的艺术 |
| 第 5 章 | [`examples/chapter-05`](./examples/chapter-05) | 配置管理 |
| 第 6 章 | [`examples/chapter-06`](./examples/chapter-06) | 登录鉴权 |
| 第 7 章 | [`examples/chapter-07`](./examples/chapter-07) | 网络请求 |
| 第 8 章 | [`examples/chapter-08`](./examples/chapter-08) | 接入大模型 |
| 第 9 章 | [`examples/chapter-09`](./examples/chapter-09) | AI Agent 模式 |
| 第 10 章 | [`examples/chapter-10`](./examples/chapter-10) | 错误处理与调试 |
| 第 11 章 | [`examples/chapter-11`](./examples/chapter-11) | 测试与发布 |
| 第 12 章 | [`examples/chapter-12`](./examples/chapter-12) | 插件系统设计 |
| 第 13 章 | [`examples/chapter-13`](./examples/chapter-13) | Ink + React 终端 UI |
| 第 14 章 | [`examples/chapter-14`](./examples/chapter-14) | CLI 作为 AI 基础设施 |

## Contributors

- [secreter](https://github.com/secreter) — 作者
- [Claude Code](https://claude.ai/claude-code) — AI 编程助手

## License

MIT
