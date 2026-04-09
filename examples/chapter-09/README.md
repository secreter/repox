# 第 9 章：AI Agent 模式 — 进阶能力

多步 Code Review，Tool Use 概念，CHANGELOG 生成。

## 新增文件

- `src/commands/review.ts` — AI 多维度 Code Review（正确性/安全性/性能/可读性）
- `src/commands/changelog.ts` — AI 汇总 commit 生成结构化 CHANGELOG

## 运行

```bash
export REPOX_AI_API_KEY=your-key
git add .
npm run dev -- review --staged
npm run dev -- changelog -n 10
npm run dev -- changelog --from v1.0.0 -o CHANGELOG.md
```
