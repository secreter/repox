# 第 13 章：Ink + React — 组件化终端界面

用 React 在终端中构建全屏 TUI 界面。

## 新增文件

- `src/tui/components/file-tree.tsx` — 文件树组件
- `src/tui/components/diff-view.tsx` — Diff 预览组件
- `src/tui/components/status-bar.tsx` — 状态栏组件
- `src/tui/components/streaming-text.tsx` — 流式文本组件
- `src/tui/review-app.tsx` — Review TUI 主应用
- 修改 `src/commands/review.ts` — 新增 `--tui` 选项

## 新增依赖

- `ink` — React for terminal
- `react` — React core
- `ink-spinner` — 加载动画组件

## 运行

```bash
git add .
npm run dev -- review --tui
# ↑↓ 切换文件, j/k 滚动 diff, q 退出
```
