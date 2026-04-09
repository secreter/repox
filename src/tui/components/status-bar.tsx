/**
 * 底部状态栏 — 显示当前文件名和快捷键提示
 */
import React from 'react'
import { Box, Text } from 'ink'

interface StatusBarProps {
  fileName: string
  activePanel: 'files' | 'diff'
  fileCount: number
  fileIndex: number
}

export function StatusBar({ fileName, activePanel, fileCount, fileIndex }: StatusBarProps) {
  return (
    <Box
      borderStyle="single"
      borderColor="gray"
      paddingX={1}
      justifyContent="space-between"
      height={3}
    >
      <Box gap={2}>
        <Text>
          <Text bold color="white">
            {fileName || 'N/A'}
          </Text>
          <Text dimColor>
            {' '}({fileIndex + 1}/{fileCount})
          </Text>
        </Text>
      </Box>
      <Box gap={1}>
        <Text dimColor>
          <Text color="yellow">Tab</Text> 切换面板
          {'  '}
          <Text color="yellow">↑↓</Text>{' '}
          {activePanel === 'files' ? '切换文件' : '滚动 diff'}
          {'  '}
          <Text color="yellow">j/k</Text> 滚动 diff
          {'  '}
          <Text color="yellow">q</Text> 退出
        </Text>
      </Box>
    </Box>
  )
}
