# 第 1 章：从浏览器到终端

本章代码实现了最基础的 CLI 骨架：

- `src/index.ts` — 入口文件，处理 `--help` 和 `--version`
- `esbuild.config.js` — 构建脚本
- `package.json` — 项目配置，包含 `bin` 字段
- `tsconfig.json` — TypeScript 配置

## 运行

```bash
npm install
npm run dev -- --help
npm run dev -- --version
```
