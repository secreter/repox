/**
 * 仓库扫描模块
 * 分析项目结构、技术栈、依赖、Git 状态等
 */
import fs from 'node:fs'
import path from 'node:path'
import { execSync } from 'node:child_process'
import { logger } from './logger.js'

export interface ScanResult {
  name: string
  root: string
  packageManager: 'npm' | 'yarn' | 'pnpm' | 'bun' | 'unknown'
  language: string[]
  frameworks: string[]
  hasTypeScript: boolean
  hasTests: boolean
  hasLint: boolean
  hasCi: boolean
  dependencies: number
  devDependencies: number
  git: GitInfo | null
  fileStats: FileStats
}

export interface GitInfo {
  branch: string
  remote: string | null
  totalCommits: number
  lastCommit: string
  isDirty: boolean
  untracked: number
}

export interface FileStats {
  totalFiles: number
  byExtension: Record<string, number>
}

/**
 * 扫描项目根目录
 */
export function scanProject(cwd?: string): ScanResult {
  const root = cwd || process.cwd()
  const name = path.basename(root)

  logger.debug(`扫描目录: ${root}`)

  return {
    name,
    root,
    packageManager: detectPackageManager(root),
    language: detectLanguages(root),
    frameworks: detectFrameworks(root),
    hasTypeScript: fs.existsSync(path.join(root, 'tsconfig.json')),
    hasTests: detectTests(root),
    hasLint: detectLint(root),
    hasCi: detectCI(root),
    ...countDependencies(root),
    git: getGitInfo(root),
    fileStats: getFileStats(root),
  }
}

function detectPackageManager(root: string): ScanResult['packageManager'] {
  if (fs.existsSync(path.join(root, 'bun.lockb')) || fs.existsSync(path.join(root, 'bun.lock'))) return 'bun'
  if (fs.existsSync(path.join(root, 'pnpm-lock.yaml'))) return 'pnpm'
  if (fs.existsSync(path.join(root, 'yarn.lock'))) return 'yarn'
  if (fs.existsSync(path.join(root, 'package-lock.json'))) return 'npm'
  return 'unknown'
}

function detectLanguages(root: string): string[] {
  const languages: string[] = []
  if (fs.existsSync(path.join(root, 'tsconfig.json'))) languages.push('TypeScript')
  if (fs.existsSync(path.join(root, 'package.json'))) languages.push('JavaScript')
  if (fs.existsSync(path.join(root, 'Cargo.toml'))) languages.push('Rust')
  if (fs.existsSync(path.join(root, 'go.mod'))) languages.push('Go')
  if (fs.existsSync(path.join(root, 'requirements.txt')) || fs.existsSync(path.join(root, 'pyproject.toml'))) languages.push('Python')
  return languages.length > 0 ? languages : ['Unknown']
}

function detectFrameworks(root: string): string[] {
  const frameworks: string[] = []
  const pkg = readPackageJson(root)
  if (!pkg) return frameworks

  const allDeps = { ...pkg.dependencies, ...pkg.devDependencies }
  if (allDeps.react) frameworks.push('React')
  if (allDeps.vue) frameworks.push('Vue')
  if (allDeps.next) frameworks.push('Next.js')
  if (allDeps.nuxt) frameworks.push('Nuxt')
  if (allDeps.express) frameworks.push('Express')
  if (allDeps.koa) frameworks.push('Koa')
  if (allDeps.fastify) frameworks.push('Fastify')
  if (allDeps.nest || allDeps['@nestjs/core']) frameworks.push('NestJS')
  if (allDeps.vite) frameworks.push('Vite')
  if (allDeps.webpack) frameworks.push('Webpack')
  if (allDeps.electron) frameworks.push('Electron')

  return frameworks
}

function detectTests(root: string): boolean {
  const pkg = readPackageJson(root)
  if (!pkg) return false
  const allDeps = { ...pkg.dependencies, ...pkg.devDependencies }
  return !!(allDeps.vitest || allDeps.jest || allDeps.mocha || allDeps.ava)
}

function detectLint(root: string): boolean {
  return (
    fs.existsSync(path.join(root, '.eslintrc')) ||
    fs.existsSync(path.join(root, '.eslintrc.js')) ||
    fs.existsSync(path.join(root, '.eslintrc.json')) ||
    fs.existsSync(path.join(root, 'eslint.config.js')) ||
    fs.existsSync(path.join(root, 'eslint.config.mjs')) ||
    fs.existsSync(path.join(root, 'biome.json'))
  )
}

function detectCI(root: string): boolean {
  return (
    fs.existsSync(path.join(root, '.github/workflows')) ||
    fs.existsSync(path.join(root, '.gitlab-ci.yml')) ||
    fs.existsSync(path.join(root, 'Jenkinsfile')) ||
    fs.existsSync(path.join(root, '.circleci'))
  )
}

function countDependencies(root: string): { dependencies: number; devDependencies: number } {
  const pkg = readPackageJson(root)
  return {
    dependencies: pkg?.dependencies ? Object.keys(pkg.dependencies).length : 0,
    devDependencies: pkg?.devDependencies ? Object.keys(pkg.devDependencies).length : 0,
  }
}

function getGitInfo(root: string): GitInfo | null {
  try {
    const exec = (cmd: string) => execSync(cmd, { cwd: root, encoding: 'utf-8' }).trim()

    const branch = exec('git rev-parse --abbrev-ref HEAD')
    let remote: string | null = null
    try {
      remote = exec('git remote get-url origin')
    } catch { /* 没有 remote */ }

    const totalCommits = parseInt(exec('git rev-list --count HEAD'), 10)
    const lastCommit = exec('git log -1 --format=%s')
    const status = exec('git status --porcelain')
    const lines = status ? status.split('\n') : []
    const untracked = lines.filter((l) => l.startsWith('??')).length
    const isDirty = lines.length > 0

    return { branch, remote, totalCommits, lastCommit, isDirty, untracked }
  } catch {
    return null
  }
}

function getFileStats(root: string): FileStats {
  const stats: FileStats = { totalFiles: 0, byExtension: {} }
  const ignoreDirs = new Set(['node_modules', '.git', 'dist', 'build', '.next', 'coverage'])

  function walk(dir: string, depth = 0): void {
    if (depth > 5) return // 限制深度
    try {
      const entries = fs.readdirSync(dir, { withFileTypes: true })
      for (const entry of entries) {
        if (ignoreDirs.has(entry.name)) continue
        const fullPath = path.join(dir, entry.name)
        if (entry.isDirectory()) {
          walk(fullPath, depth + 1)
        } else if (entry.isFile()) {
          stats.totalFiles++
          const ext = path.extname(entry.name).toLowerCase() || '(无扩展名)'
          stats.byExtension[ext] = (stats.byExtension[ext] || 0) + 1
        }
      }
    } catch { /* 权限问题忽略 */ }
  }

  walk(root)
  return stats
}

function readPackageJson(root: string): Record<string, Record<string, string>> | null {
  const pkgPath = path.join(root, 'package.json')
  if (!fs.existsSync(pkgPath)) return null
  try {
    return JSON.parse(fs.readFileSync(pkgPath, 'utf-8'))
  } catch {
    return null
  }
}
