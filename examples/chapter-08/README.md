# 第 8 章：接入大模型 — 基础能力

OpenAI SDK 兼容接口接入火山引擎豆包，流式/非流式调用。

## 新增文件

- `src/core/ai.ts` — createAIClient / chat / chatStream / streamToStdout
- `src/commands/explain.ts` — AI 解读代码（流式输出）
- `src/commands/commit.ts` — AI 生成 commit message

## 新增依赖

- `openai` — LLM SDK（兼容火山引擎）

## 运行

```bash
export REPOX_AI_API_KEY=your-key
npm run dev -- explain src/core/logger.ts
npm run dev -- commit --dry-run
```
