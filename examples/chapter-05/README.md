# 第 5 章：配置管理

三层配置模型：默认 < 全局 < 项目 < 环境变量 < 命令行参数。

## 新增文件

- `src/core/config.ts` — 配置 schema（zod）+ cosmiconfig 加载 + 多层合并
- `src/commands/config.ts` — config get/set/list/reset/path 子命令

## 新增依赖

- `cosmiconfig` — 配置文件自动发现
- `zod` — schema 校验

## 运行

```bash
npm run dev -- config list
npm run dev -- config get ai.model
npm run dev -- config set ai.model gpt-4o
npm run dev -- config path
```
