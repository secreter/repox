/**
 * Review TUI 主应用组件
 * 组合文件树、Diff 预览和状态栏
 */
import React, { useState, useMemo } from 'react'
import { Box, Text, useInput, useApp } from 'ink'
import { FileTree, type FileEntry } from './components/file-tree.js'
import { DiffView } from './components/diff-view.js'
import { StatusBar } from './components/status-bar.js'

interface ReviewAppProps {
  files: FileEntry[]
  diffs: Map<string, string>
  termWidth: number
  termHeight: number
}

export function ReviewApp({ files, diffs, termWidth, termHeight }: ReviewAppProps) {
  const { exit } = useApp()
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [activePanel, setActivePanel] = useState<'files' | 'diff'>('files')

  const selectedFile = files[selectedIndex]
  const currentDiff = selectedFile ? (diffs.get(selectedFile.name) ?? '') : ''

  // Layout calculation
  const statusBarHeight = 3
  const mainHeight = Math.max(8, termHeight - statusBarHeight)

  useInput((input, key) => {
    if (input === 'q') {
      exit()
      return
    }

    if (key.tab) {
      setActivePanel((prev) => (prev === 'files' ? 'diff' : 'files'))
    }
  })

  if (files.length === 0) {
    return (
      <Box flexDirection="column" padding={1}>
        <Text bold color="yellow">
          repox review --tui
        </Text>
        <Box marginTop={1}>
          <Text>没有找到变更文件。请先修改文件或使用 git add 暂存变更。</Text>
        </Box>
        <Box marginTop={1}>
          <Text dimColor>按 q 退出</Text>
        </Box>
      </Box>
    )
  }

  return (
    <Box flexDirection="column" width={termWidth} height={termHeight}>
      {/* Header */}
      <Box paddingX={1} height={1}>
        <Text bold color="cyan">
          repox review
        </Text>
        <Text dimColor> — AI Code Review TUI</Text>
      </Box>

      {/* Main content: file tree + diff view */}
      <Box flexDirection="row" height={mainHeight}>
        <FileTree
          files={files}
          selectedIndex={selectedIndex}
          onSelect={setSelectedIndex}
          isFocused={activePanel === 'files'}
          height={mainHeight}
        />
        <DiffView
          diff={currentDiff}
          fileName={selectedFile?.name ?? ''}
          isFocused={activePanel === 'diff'}
          height={mainHeight}
        />
      </Box>

      {/* Status bar */}
      <StatusBar
        fileName={selectedFile?.name ?? ''}
        activePanel={activePanel}
        fileCount={files.length}
        fileIndex={selectedIndex}
      />
    </Box>
  )
}
