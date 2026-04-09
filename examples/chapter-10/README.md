# 第 10 章：错误处理与调试

统一错误分类、用户友好信息、退出码规范、debug 模式。

## 新增文件

- `src/core/error.ts` — UserError / NetworkError / handleError / ExitCode
- `src/commands/doctor.ts` — 环境健康检查（Node.js/Git/npm/认证状态）

## 运行

```bash
npm run dev -- doctor
npm run dev -- --debug doctor
npm run dev -- explain nonexistent.ts   # 测试用户友好错误信息
```
