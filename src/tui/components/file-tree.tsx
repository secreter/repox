/**
 * 文件树组件 — 显示变更文件列表
 */
import React, { useState } from 'react'
import { Box, Text, useInput } from 'ink'

export interface FileEntry {
  name: string
  status: 'added' | 'modified' | 'deleted' | 'renamed'
}

interface FileTreeProps {
  files: FileEntry[]
  selectedIndex: number
  onSelect: (index: number) => void
  isFocused: boolean
  height: number
}

function statusIcon(status: FileEntry['status']): { label: string; color: string } {
  switch (status) {
    case 'added':
      return { label: 'A', color: 'green' }
    case 'modified':
      return { label: 'M', color: 'yellow' }
    case 'deleted':
      return { label: 'D', color: 'red' }
    case 'renamed':
      return { label: 'R', color: 'cyan' }
  }
}

export function FileTree({ files, selectedIndex, onSelect, isFocused, height }: FileTreeProps) {
  // Calculate visible window for scrolling
  const maxVisible = Math.max(1, height - 2) // account for border
  const [scrollOffset, setScrollOffset] = useState(0)

  useInput(
    (input, key) => {
      if (!isFocused) return

      if (key.upArrow) {
        const next = Math.max(0, selectedIndex - 1)
        onSelect(next)
        // Adjust scroll if needed
        if (next < scrollOffset) {
          setScrollOffset(next)
        }
      } else if (key.downArrow) {
        const next = Math.min(files.length - 1, selectedIndex + 1)
        onSelect(next)
        if (next >= scrollOffset + maxVisible) {
          setScrollOffset(next - maxVisible + 1)
        }
      }
    },
    { isActive: isFocused },
  )

  const visibleFiles = files.slice(scrollOffset, scrollOffset + maxVisible)

  return (
    <Box
      flexDirection="column"
      borderStyle={isFocused ? 'double' : 'single'}
      borderColor={isFocused ? 'cyan' : 'gray'}
      width={30}
      height={height}
    >
      <Box paddingX={1}>
        <Text bold color="cyan">
          Files ({files.length})
        </Text>
      </Box>
      {visibleFiles.map((file, i) => {
        const realIndex = scrollOffset + i
        const isSelected = realIndex === selectedIndex
        const icon = statusIcon(file.status)
        // Truncate long file names
        const maxNameLen = 24
        const displayName =
          file.name.length > maxNameLen
            ? '...' + file.name.slice(file.name.length - maxNameLen + 3)
            : file.name

        return (
          <Box key={file.name} paddingX={1}>
            <Text
              inverse={isSelected}
              color={isSelected ? undefined : undefined}
              bold={isSelected}
            >
              <Text color={icon.color}>{icon.label}</Text>
              {' '}
              {displayName}
            </Text>
          </Box>
        )
      })}
      {files.length > maxVisible && (
        <Box paddingX={1}>
          <Text dimColor>
            [{scrollOffset + 1}-{Math.min(scrollOffset + maxVisible, files.length)}/{files.length}]
          </Text>
        </Box>
      )}
    </Box>
  )
}
