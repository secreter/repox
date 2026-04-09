# 第 12 章：插件系统设计

约定式插件发现 + 生命周期钩子 + 示例插件。

## 新增文件

- `src/core/plugin-manager.ts` — 插件安装/卸载/加载/Hook 执行
- `src/commands/plugin.ts` — plugin install/uninstall/list 子命令

## 示例插件

见 `plugins/repox-plugin-feishu/` 目录，一个完整的飞书通知插件示例。

## 运行

```bash
npm run dev -- plugin list
npm run dev -- plugin install <plugin-name>
npm run dev -- plugin uninstall <plugin-name>
```
