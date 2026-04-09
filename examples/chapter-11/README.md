# 第 11 章：测试与发布

vitest 单元/集成测试，esbuild 打包，npm publish 流程。

## 新增文件

- `vitest.config.ts` — 测试配置
- `tests/unit/logger.test.ts` — 日志模块测试
- `tests/unit/error.test.ts` — 错误处理测试
- `tests/unit/config.test.ts` — 配置模块测试
- `tests/unit/format.test.ts` — 格式化工具测试
- `tests/unit/git.test.ts` — Git 工具测试
- `tests/unit/scanner.test.ts` — 扫描器测试
- `tests/unit/auth.test.ts` — 认证模块测试
- `tests/unit/api-client.test.ts` — HTTP 客户端测试
- `tests/unit/plugin-manager.test.ts` — 插件管理测试
- `tests/integration/cli.test.ts` — CLI 集成测试

## 运行

```bash
npm test              # 运行所有测试
npm run build         # esbuild 打包
./dist/index.js --version  # 验证打包产物
```
