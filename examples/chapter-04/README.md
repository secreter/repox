# 第 4 章：输出的艺术

实现统一的日志模块和多格式输出工具。

## 新增文件

- `src/core/logger.ts` — 语义化日志（info/success/warn/error/verbose/debug）
- `src/utils/format.ts` — 多格式输出（table/json/plain + 树形结构）
- `src/commands/scan.ts` — 完整的 scan 命令实现
- `src/core/scanner.ts` — 项目扫描模块

## 新增依赖

- `chalk` — 终端颜色
- `cli-table3` — 表格输出

## 运行

```bash
npm run dev -- scan
npm run dev -- scan --format json
npm run dev -- scan --format plain
npm run dev -- --verbose scan
```
