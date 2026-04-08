# 附录 A：CLI 开发常用库速查表

按功能分类整理，每个库标注一句话描述和适用场景。版本和 API 以 2025 年为准。

---

## CLI 框架

| 库 | npm 包名 | 描述 | 适用场景 |
|---|---|---|---|
| Commander.js | `commander` | Node.js 生态最主流的命令行解析库，API 简洁，文档完善 | 绝大多数 CLI 项目的首选，本书配套项目 repox 使用 |
| yargs | `yargs` | 功能丰富的命令行解析库，自动生成帮助信息和补全脚本 | 需要复杂参数校验和自动补全的项目 |
| cac | `cac` | 轻量级命令行解析库，API 类似 Commander 但体积更小 | 对依赖体积敏感的小型 CLI |
| Clipanion | `clipanion` | 类型安全的命令行框架，Yarn 内部使用 | TypeScript 重度用户，追求编译期命令校验 |
| oclif | `oclif` | Salesforce 出品的企业级 CLI 框架，内置插件系统和代码生成 | 大型 CLI 工具、需要插件生态的项目 |
| meow | `meow` | 极简 CLI 辅助库，只做参数解析，不管命令注册 | 单命令工具、脚本级 CLI |

## 交互

| 库 | npm 包名 | 描述 | 适用场景 |
|---|---|---|---|
| @inquirer/prompts | `@inquirer/prompts` | Inquirer.js v2，模块化架构，按需引入单个 prompt 类型 | 需要交互式问答的 CLI（推荐，替代旧版 inquirer） |
| prompts | `prompts` | 轻量级交互提示库，零依赖，支持链式问答 | 追求最小依赖的项目 |
| enquirer | `enquirer` | 功能丰富的交互库，内置表单、多选、自动补全等复杂交互 | 需要高级交互模式（如表单、snippet）的场景 |
| @clack/prompts | `@clack/prompts` | 美观的交互组件，自带视觉风格 | 重视视觉一致性的现代 CLI |

## 输出美化

| 库 | npm 包名 | 描述 | 适用场景 |
|---|---|---|---|
| chalk | `chalk` | 终端文本着色，支持 256 色和 TrueColor | 通用文本着色，生态最成熟 |
| picocolors | `picocolors` | 极小体积的终端着色库（≈2KB），性能好 | 对体积和性能敏感的项目（推荐作为 chalk 替代） |
| kleur | `kleur` | 轻量终端着色库，API 简洁 | chalk 的轻量替代 |
| colorette | `colorette` | 另一个轻量着色库，和 picocolors 定位相同 | 同 picocolors |
| cli-table3 | `cli-table3` | 终端表格渲染，支持合并单元格和对齐 | 展示结构化数据 |
| boxen | `boxen` | 在终端中渲染带边框的文本框 | 突出显示重要信息（版本更新提示等） |
| listr2 | `listr2` | 任务列表管理器，支持并发任务和嵌套子任务 | 多步骤任务的进度展示 |
| ora | `ora` | 优雅的终端 spinner | 单个异步操作的加载提示 |
| cli-spinners | `cli-spinners` | Spinner 动画帧集合（70+ 种样式） | 配合自定义 spinner 使用 |
| log-symbols | `log-symbols` | 跨平台的日志符号（✓ ✗ ℹ ⚠） | 状态信息展示 |
| figures | `figures` | Unicode 符号，Windows 降级为 ASCII 替代 | 跨平台符号输出 |
| terminal-link | `terminal-link` | 终端可点击链接（支持的终端中） | 输出中嵌入 URL |
| gradient-string | `gradient-string` | 终端文本渐变色 | 品牌化的 CLI 欢迎信息 |
| cli-highlight | `cli-highlight` | 终端代码语法高亮 | 显示代码片段 |

## 参数校验

| 库 | npm 包名 | 描述 | 适用场景 |
|---|---|---|---|
| zod | `zod` | TypeScript-first 的 schema 校验库，类型推导强大 | 配置文件和参数校验首选 |
| yup | `yup` | 基于链式 API 的对象校验库 | 偏好链式 API 的项目 |
| joi | `joi` | 功能最完整的校验库，hapi 生态出品 | 需要极其细粒度校验规则的场景 |
| ajv | `ajv` | JSON Schema 校验器，性能极好 | 基于 JSON Schema 的校验 |
| typebox | `@sinclair/typebox` | 用 TypeScript 语法定义 JSON Schema | 需要同时生成 JSON Schema 和 TypeScript 类型 |
| valibot | `valibot` | 模块化 schema 库，体积小于 zod | 对 bundle 体积极度敏感 |

## 配置

| 库 | npm 包名 | 描述 | 适用场景 |
|---|---|---|---|
| cosmiconfig | `cosmiconfig` | 自动搜索配置文件（package.json / .rc / .config.js 等） | 需要多种配置文件格式的 CLI |
| conf | `conf` | 简单的持久化配置存储，遵循 XDG 规范 | 存储用户偏好和凭证 |
| rc | `rc` | 按优先级合并配置源（默认值 < 配置文件 < 环境变量 < 命令行参数） | 需要多层配置覆盖的项目 |
| dotenv | `dotenv` | 从 .env 文件加载环境变量 | 本地开发环境的密钥管理 |
| dotenv-expand | `dotenv-expand` | dotenv 扩展，支持变量引用（`$VAR`） | .env 文件中需要变量引用 |
| env-paths | `env-paths` | 获取 OS 特定的数据/配置/缓存目录路径 | 遵循 XDG 规范存储文件 |

## 文件操作

| 库 | npm 包名 | 描述 | 适用场景 |
|---|---|---|---|
| globby | `globby` | 基于 fast-glob 的文件匹配，支持 .gitignore 过滤 | 按模式查找文件 |
| fast-glob | `fast-glob` | 高性能 glob 匹配引擎 | globby 的底层库，追求极致性能时直接使用 |
| chokidar | `chokidar` | 跨平台文件监听，比 Node.js 原生 fs.watch 稳定 | watch 模式、热重载 |
| fs-extra | `fs-extra` | fs 模块增强，添加 copy / move / mkdirp / remove 等方法 | 频繁的文件系统操作 |
| tmp | `tmp` | 创建临时文件和目录，进程退出时自动清理 | 需要临时工作空间的操作 |
| proper-lockfile | `proper-lockfile` | 跨平台文件锁 | 防止多个 CLI 实例同时写同一个文件 |

## 网络

| 库 | npm 包名 | 描述 | 适用场景 |
|---|---|---|---|
| undici | `undici` | Node.js 官方 HTTP 客户端，性能好，支持 HTTP/1.1 和 HTTP/2 | Node.js 18+ 项目的首选 HTTP 客户端 |
| got | `got` | 功能丰富的 HTTP 客户端，支持重试、分页、钩子 | 需要高级 HTTP 功能（重试、超时、流）的场景 |
| ky | `ky` | 基于 Fetch API 的轻量 HTTP 客户端 | 偏好 Fetch 风格 API 的项目 |
| node-fetch | `node-fetch` | Fetch API 的 Node.js polyfill | Node.js 16 以下需要 Fetch API 的项目（18+ 已内置） |
| eventsource-parser | `eventsource-parser` | Server-Sent Events (SSE) 解析器 | 解析 AI API 的流式响应 |

## 进程管理

| 库 | npm 包名 | 描述 | 适用场景 |
|---|---|---|---|
| execa | `execa` | 子进程执行增强，Promise 接口，自动处理转义和编码 | 任何需要调用外部命令的场景（推荐） |
| cross-spawn | `cross-spawn` | 跨平台 child_process.spawn，修复 Windows 上的路径和引号问题 | 需要跨平台兼容的子进程调用 |
| shelljs | `shelljs` | 在 Node.js 中使用 Unix shell 命令（cp, rm, mkdir 等） | 构建脚本、需要类 shell 操作但不想依赖 bash |
| tree-kill | `tree-kill` | 杀掉进程及其所有子进程 | 清理子进程树，避免僵尸进程 |
| signal-exit | `signal-exit` | 可靠的进程退出事件监听 | 需要在各种退出场景下执行清理 |

## 终端 UI

| 库 | npm 包名 | 描述 | 适用场景 |
|---|---|---|---|
| ink | `ink` | 用 React 构建终端界面，Flexbox 布局 | 复杂交互式 TUI（本书第 13 章） |
| ink-text-input | `ink-text-input` | Ink 文本输入组件 | Ink 应用中的文本输入 |
| ink-select-input | `ink-select-input` | Ink 选择列表组件 | Ink 应用中的列表选择 |
| ink-spinner | `ink-spinner` | Ink Spinner 组件 | Ink 应用中的加载动画 |
| ink-table | `ink-table` | Ink 表格组件 | Ink 应用中的数据表格 |
| blessed | `blessed` | 功能完整的终端 UI 库，curses 风格 | 需要窗口、滚动条等传统 TUI 元素 |
| terminal-kit | `terminal-kit` | 全功能终端工具包，支持鼠标、绘图、菜单 | 需要鼠标支持或图形绘制 |

## 测试

| 库 | npm 包名 | 描述 | 适用场景 |
|---|---|---|---|
| vitest | `vitest` | Vite 驱动的测试框架，ESM 原生支持，兼容 Jest API | TypeScript + ESM 项目的首选（推荐） |
| jest | `jest` | 最流行的测试框架，生态完善 | 已有 Jest 基础设施的项目 |
| ava | `ava` | 简洁的并发测试框架 | 偏好最小化测试 API 的项目 |
| nock | `nock` | HTTP 请求拦截和 mock | 测试 HTTP 调用（API 集成测试） |
| msw | `msw` | Mock Service Worker，可拦截 fetch 和 XHR | 比 nock 更现代的 HTTP mock 方案 |
| strip-ansi | `strip-ansi` | 去除 ANSI 转义序列 | 测试中比较终端输出文本 |
| mock-stdin | `mock-stdin` | 模拟 stdin 输入 | 测试交互式 CLI 的输入处理 |

## 发布与版本管理

| 库 | npm 包名 | 描述 | 适用场景 |
|---|---|---|---|
| changesets | `@changesets/cli` | 变更集管理，适合 monorepo，生成 CHANGELOG | 需要精细控制版本和变更日志的项目（推荐） |
| semantic-release | `semantic-release` | 基于 commit message 自动决定版本号并发布 | 全自动化发布流程 |
| np | `np` | 交互式 npm 发布辅助工具 | 手动发布但希望有引导流程 |
| standard-version | `standard-version` | 基于 conventional commits 生成版本和 CHANGELOG | 遵循 conventional commits 规范的项目 |
| bumpp | `bumpp` | 交互式版本号 bump 工具 | 轻量级版本管理 |
| pkg-pr-new | `pkg-pr-new` | PR 级别的预发布，每个 PR 自动发布可安装的预览版 | 需要让 PR 作者/审查者试用未合并的改动 |

## 通用工具

| 库 | npm 包名 | 描述 | 适用场景 |
|---|---|---|---|
| debug | `debug` | 基于命名空间的调试日志，通过环境变量控制输出 | 开发和排查问题时的调试信息 |
| update-notifier | `update-notifier` | 检查 npm 新版本并提示用户更新 | 所有公开发布的 CLI 工具 |
| open | `open` | 跨平台打开 URL、文件或应用 | 在浏览器中打开文档或认证页面 |
| clipboardy | `clipboardy` | 跨平台剪贴板读写 | 复制输出到剪贴板 |
| which | `which` | 查找可执行文件路径（Node.js 版 `which` 命令） | 检查外部依赖是否安装 |
| semver | `semver` | 语义化版本号解析和比较 | 版本号相关的逻辑 |
| minimatch | `minimatch` | glob 模式匹配 | 判断文件路径是否匹配某个模式 |
| wrap-ansi | `wrap-ansi` | ANSI 感知的文本换行 | 在固定宽度中正确换行带颜色的文本 |
| slice-ansi | `slice-ansi` | ANSI 感知的文本截取 | 截取带颜色文本时不破坏转义序列 |
| string-width | `string-width` | 计算字符串的显示宽度（正确处理中文和 emoji） | 终端中的文本对齐 |
