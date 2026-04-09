# 第 14 章：面向未来 — CLI 作为 AI 基础设施

MCP 协议、子进程沙箱、CLI as API、开源运营。

本章为展望性内容，代码为概念示例。

## 核心概念

### CLI as MCP Server

```typescript
// 将 repox scan 暴露为 MCP tool
const tools = [{
  name: 'scan_project',
  description: '扫描项目结构',
  inputSchema: { type: 'object', properties: { path: { type: 'string' } } },
  handler: async (params) => scanProject(params.path),
}]
```

### CLI as API（程序化调用）

```typescript
import { createProgram } from 'repox'
const program = createProgram()
await program.parseAsync(['node', 'repox', 'scan', '--format', 'json'])
```

## 完整项目

本章无新增源文件。完整的 repox 项目代码在仓库根目录。
