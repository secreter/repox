/**
 * Git 工具函数
 * 封装常用的 Git 操作
 */
import { execSync } from 'node:child_process'

function exec(cmd: string, cwd?: string): string {
  return execSync(cmd, { cwd, encoding: 'utf-8', stdio: ['pipe', 'pipe', 'pipe'] }).trim()
}

// 检查是否在 Git 仓库中
export function isGitRepo(cwd?: string): boolean {
  try {
    exec('git rev-parse --is-inside-work-tree', cwd)
    return true
  } catch {
    return false
  }
}

// 获取仓库根目录
export function getGitRoot(cwd?: string): string {
  return exec('git rev-parse --show-toplevel', cwd)
}

// 获取当前分支
export function getCurrentBranch(cwd?: string): string {
  return exec('git rev-parse --abbrev-ref HEAD', cwd)
}

// 获取 staged 文件的 diff
export function getStagedDiff(cwd?: string): string {
  return exec('git diff --cached', cwd)
}

// 获取所有变更的 diff（staged + unstaged）
export function getAllDiff(cwd?: string): string {
  return exec('git diff HEAD', cwd)
}

// 获取 staged 文件列表
export function getStagedFiles(cwd?: string): string[] {
  const output = exec('git diff --cached --name-only', cwd)
  return output ? output.split('\n') : []
}

// 获取未提交的变更文件
export function getChangedFiles(cwd?: string): string[] {
  const output = exec('git diff --name-only HEAD', cwd)
  return output ? output.split('\n') : []
}

// 获取未追踪的文件
export function getUntrackedFiles(cwd?: string): string[] {
  const output = exec('git ls-files --others --exclude-standard', cwd)
  return output ? output.split('\n') : []
}

// 获取最近 N 条 commit 记录
export function getRecentCommits(count = 10, cwd?: string): Array<{ hash: string; message: string; date: string; author: string }> {
  const output = exec(`git log -${count} --format=%H%n%s%n%ai%n%an%n---`, cwd)
  const blocks = output.split('\n---\n').filter(Boolean)
  return blocks.map((block) => {
    const [hash, message, date, author] = block.split('\n')
    return { hash, message, date, author }
  })
}

// 获取两个 ref 之间的 commits
export function getCommitsBetween(from: string, to = 'HEAD', cwd?: string): Array<{ hash: string; message: string }> {
  const output = exec(`git log ${from}..${to} --format=%H%n%s%n---`, cwd)
  const blocks = output.split('\n---\n').filter(Boolean)
  return blocks.map((block) => {
    const [hash, message] = block.split('\n')
    return { hash, message }
  })
}

// 读取某个文件在某个 commit 时的内容
export function getFileAtCommit(file: string, commit = 'HEAD', cwd?: string): string {
  return exec(`git show ${commit}:${file}`, cwd)
}

// 执行 git commit
export function createCommit(message: string, cwd?: string): string {
  return exec(`git commit -m "${message.replace(/"/g, '\\"')}"`, cwd)
}

// stage 所有变更
export function stageAll(cwd?: string): void {
  exec('git add -A', cwd)
}

// 获取 remote URL
export function getRemoteUrl(cwd?: string): string | null {
  try {
    return exec('git remote get-url origin', cwd)
  } catch {
    return null
  }
}

// 从 remote URL 解析 owner/repo
export function parseGitHubRepo(remoteUrl: string): { owner: string; repo: string } | null {
  // 支持 HTTPS 和 SSH 格式
  const httpsMatch = remoteUrl.match(/github\.com\/([^/]+)\/([^/.]+)/)
  const sshMatch = remoteUrl.match(/github\.com:([^/]+)\/([^/.]+)/)
  const match = httpsMatch || sshMatch
  if (!match) return null
  return { owner: match[1], repo: match[2] }
}
