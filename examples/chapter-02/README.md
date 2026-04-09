# 第 2 章：命令设计的艺术

在第 1 章的基础上引入 Commander.js，搭建子命令体系。

## 新增文件

- `src/cli.ts` — Commander 主程序，注册全局选项和子命令
- `src/commands/scan.ts` — scan 子命令骨架
- `src/index.ts` — 改为调用 cli.ts 的 run()

## 新增依赖

- `commander` — CLI 框架
- `zod` — 参数校验

## 运行

```bash
npm install
npm run dev -- --help
npm run dev -- scan --help
```
