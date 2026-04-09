# 第 7 章：网络请求

中间件模式的 HTTP 客户端，支持认证注入、重试、日志。

## 新增文件

- `src/core/api-client.ts` — ApiClient 类，中间件链（auth/retry/logging）
- `src/commands/deps.ts` — deps check / deps audit 子命令
- `src/utils/git.ts` — Git 工具函数

## 运行

```bash
npm run dev -- deps check
npm run dev -- deps audit
```
