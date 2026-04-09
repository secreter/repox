/**
 * Diff 预览组件 — 显示选中文件的 diff 内容
 */
import React, { useState, useEffect } from 'react'
import { Box, Text, useInput } from 'ink'

interface DiffViewProps {
  diff: string
  fileName: string
  isFocused: boolean
  height: number
}

interface DiffLine {
  text: string
  type: 'add' | 'remove' | 'context' | 'header'
}

function parseDiffLines(diff: string): DiffLine[] {
  if (!diff) return []
  return diff.split('\n').map((line) => {
    if (line.startsWith('+++') || line.startsWith('---') || line.startsWith('@@')) {
      return { text: line, type: 'header' }
    } else if (line.startsWith('+')) {
      return { text: line, type: 'add' }
    } else if (line.startsWith('-')) {
      return { text: line, type: 'remove' }
    } else {
      return { text: line, type: 'context' }
    }
  })
}

function lineColor(type: DiffLine['type']): string | undefined {
  switch (type) {
    case 'add':
      return 'green'
    case 'remove':
      return 'red'
    case 'header':
      return 'cyan'
    case 'context':
      return undefined
  }
}

export function DiffView({ diff, fileName, isFocused, height }: DiffViewProps) {
  const lines = parseDiffLines(diff)
  const maxVisible = Math.max(1, height - 3) // border + header
  const [scrollTop, setScrollTop] = useState(0)

  // Reset scroll when file changes
  useEffect(() => {
    setScrollTop(0)
  }, [fileName])

  useInput(
    (input, key) => {
      if (!isFocused) return

      if (input === 'j' || key.downArrow) {
        setScrollTop((prev) => Math.min(prev + 1, Math.max(0, lines.length - maxVisible)))
      } else if (input === 'k' || key.upArrow) {
        setScrollTop((prev) => Math.max(0, prev - 1))
      } else if (key.pageDown) {
        setScrollTop((prev) =>
          Math.min(prev + maxVisible, Math.max(0, lines.length - maxVisible)),
        )
      } else if (key.pageUp) {
        setScrollTop((prev) => Math.max(0, prev - maxVisible))
      } else if (key.home) {
        setScrollTop(0)
      } else if (key.end) {
        setScrollTop(Math.max(0, lines.length - maxVisible))
      }
    },
    { isActive: isFocused },
  )

  const visibleLines = lines.slice(scrollTop, scrollTop + maxVisible)

  return (
    <Box
      flexDirection="column"
      borderStyle={isFocused ? 'double' : 'single'}
      borderColor={isFocused ? 'cyan' : 'gray'}
      flexGrow={1}
      height={height}
      overflow="hidden"
    >
      <Box paddingX={1} justifyContent="space-between">
        <Text bold color="cyan">
          {fileName || 'No file selected'}
        </Text>
        {lines.length > maxVisible && (
          <Text dimColor>
            L{scrollTop + 1}-{Math.min(scrollTop + maxVisible, lines.length)}/{lines.length}
          </Text>
        )}
      </Box>
      {lines.length === 0 ? (
        <Box paddingX={1}>
          <Text dimColor>No diff content</Text>
        </Box>
      ) : (
        visibleLines.map((line, i) => {
          const color = lineColor(line.type)
          const bgColor = line.type === 'add' ? undefined : line.type === 'remove' ? undefined : undefined
          return (
            <Box key={`${scrollTop + i}`} paddingX={1}>
              <Text
                color={color}
                dimColor={line.type === 'context'}
              >
                {line.text}
              </Text>
            </Box>
          )
        })
      )}
    </Box>
  )
}
