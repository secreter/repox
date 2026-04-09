# 第 6 章：登录鉴权

GitHub OAuth Device Flow 登录，Token 安全存储。

## 新增文件

- `src/core/auth.ts` — Device Flow 请求/轮询、Token 存储（0600 权限）
- `src/commands/auth.ts` — login / logout / whoami 命令

## 新增依赖

- `open` — 自动打开浏览器

## 运行

```bash
npm run dev -- login
npm run dev -- login --token <your-github-token>
npm run dev -- whoami
npm run dev -- logout
```
