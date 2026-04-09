# 第 3 章：交互式体验

引入 @inquirer/prompts 和 ora，实现交互式命令。

## 新增文件

- `src/commands/init.ts` — 交互式初始化向导（select / input / confirm）
- 修改 `src/cli.ts` — 注册 init 命令

## 新增依赖

- `@inquirer/prompts` — 交互组件
- `ora` — 加载动画

## 运行

```bash
npm install
npm run dev -- init
npm run dev -- init -y   # 跳过交互
```
