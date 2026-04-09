/**
 * TUI 入口 — Ink render 启动全屏终端界面
 */
import React from 'react'
import { render } from 'ink'
import { ReviewApp } from './review-app.js'
import { type FileEntry } from './components/file-tree.js'
import { execSync } from 'node:child_process'

/**
 * 从 git diff 输出解析出每个文件的 diff 内容
 */
function parseDiffByFile(fullDiff: string): Map<string, string> {
  const diffs = new Map<string, string>()
  // Split by "diff --git" boundaries
  const parts = fullDiff.split(/^diff --git /m)

  for (const part of parts) {
    if (!part.trim()) continue
    // Extract file name from "a/path b/path"
    const headerMatch = part.match(/^a\/(.+?)\s+b\/(.+)/)
    if (headerMatch) {
      const fileName = headerMatch[2]
      diffs.set(fileName, 'diff --git ' + part)
    }
  }

  return diffs
}

/**
 * 从 git status --porcelain 解析文件状态
 */
function parseFileStatus(line: string): FileEntry['status'] {
  const code = line.trim().slice(0, 2)
  if (code.includes('A') || code === '??') return 'added'
  if (code.includes('D')) return 'deleted'
  if (code.includes('R')) return 'renamed'
  return 'modified'
}

export interface TuiOptions {
  staged?: boolean
}

/**
 * 启动 Review TUI
 */
export async function startReviewTui(options: TuiOptions = {}): Promise<void> {
  const termWidth = process.stdout.columns || 80
  const termHeight = process.stdout.rows || 24

  // Gather git information
  let fileLines: string[]
  let fullDiff: string

  try {
    if (options.staged) {
      fileLines = execSync('git diff --cached --name-status', { encoding: 'utf-8' })
        .trim()
        .split('\n')
        .filter(Boolean)
      fullDiff = execSync('git diff --cached', { encoding: 'utf-8' })
    } else {
      fileLines = execSync('git diff HEAD --name-status', { encoding: 'utf-8' })
        .trim()
        .split('\n')
        .filter(Boolean)
      fullDiff = execSync('git diff HEAD', { encoding: 'utf-8' })
    }
  } catch {
    // Fallback: try unstaged diff
    try {
      fileLines = execSync('git diff --name-status', { encoding: 'utf-8' })
        .trim()
        .split('\n')
        .filter(Boolean)
      fullDiff = execSync('git diff', { encoding: 'utf-8' })
    } catch {
      fileLines = []
      fullDiff = ''
    }
  }

  // Parse file entries
  const files: FileEntry[] = fileLines.map((line) => {
    const parts = line.split('\t')
    const statusCode = parts[0]!.trim()
    const fileName = parts.length > 2 ? parts[2]! : parts[1]! // handle renames
    let status: FileEntry['status']
    if (statusCode.startsWith('A')) status = 'added'
    else if (statusCode.startsWith('D')) status = 'deleted'
    else if (statusCode.startsWith('R')) status = 'renamed'
    else status = 'modified'
    return { name: fileName, status }
  })

  // Parse per-file diffs
  const diffs = parseDiffByFile(fullDiff)

  const instance = render(
    <ReviewApp
      files={files}
      diffs={diffs}
      termWidth={termWidth}
      termHeight={termHeight}
    />,
    { exitOnCtrlC: true },
  )

  await instance.waitUntilExit()
}
