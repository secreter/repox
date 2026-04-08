/**
 * repox doctor — 项目健康检查
 */
import { Command } from 'commander'
import chalk from 'chalk'
import { execSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { logger } from '../core/logger.js'
import { isGitRepo } from '../utils/git.js'
import { getAIApiKey, getGitHubToken } from '../core/auth.js'

interface CheckResult {
  name: string
  status: 'pass' | 'warn' | 'fail'
  message: string
}

export function registerDoctorCommand(program: Command): void {
  program
    .command('doctor')
    .description('检查项目和 repox 环境的健康状态')
    .action(async () => {
      logger.title('repox 健康检查')

      const checks: CheckResult[] = []

      // 1. Node.js 版本
      const nodeVersion = process.version
      const major = parseInt(nodeVersion.slice(1).split('.')[0], 10)
      checks.push({
        name: 'Node.js 版本',
        status: major >= 18 ? 'pass' : 'fail',
        message: major >= 18 ? nodeVersion : `${nodeVersion}（需要 >= 18.0.0）`,
      })

      // 2. Git 是否可用
      checks.push(checkCommand('Git', 'git --version'))

      // 3. 是否在 Git 仓库中
      checks.push({
        name: 'Git 仓库',
        status: isGitRepo() ? 'pass' : 'warn',
        message: isGitRepo() ? '当前目录是 Git 仓库' : '当前目录不是 Git 仓库',
      })

      // 4. package.json 存在
      const hasPkg = fs.existsSync(path.join(process.cwd(), 'package.json'))
      checks.push({
        name: 'package.json',
        status: hasPkg ? 'pass' : 'warn',
        message: hasPkg ? '已找到' : '当前目录没有 package.json',
      })

      // 5. TypeScript 配置
      const hasTsConfig = fs.existsSync(path.join(process.cwd(), 'tsconfig.json'))
      checks.push({
        name: 'TypeScript',
        status: hasTsConfig ? 'pass' : 'warn',
        message: hasTsConfig ? 'tsconfig.json 已找到' : '未检测到 TypeScript 配置',
      })

      // 6. GitHub 认证
      const hasGitHub = !!getGitHubToken()
      checks.push({
        name: 'GitHub 认证',
        status: hasGitHub ? 'pass' : 'warn',
        message: hasGitHub ? '已配置' : '未配置（部分功能不可用）',
      })

      // 7. AI API Key
      const hasAI = !!getAIApiKey()
      checks.push({
        name: 'AI API Key',
        status: hasAI ? 'pass' : 'warn',
        message: hasAI ? '已配置' : '未配置（AI 功能不可用）',
      })

      // 8. npm 是否可用
      checks.push(checkCommand('npm', 'npm --version'))

      // 打印结果
      let passCount = 0
      let warnCount = 0
      let failCount = 0

      for (const check of checks) {
        const icon = check.status === 'pass'
          ? chalk.green('✔')
          : check.status === 'warn'
            ? chalk.yellow('⚠')
            : chalk.red('✖')

        logger.plain(`  ${icon} ${chalk.bold(check.name)}: ${check.message}`)

        if (check.status === 'pass') passCount++
        if (check.status === 'warn') warnCount++
        if (check.status === 'fail') failCount++
      }

      logger.newline()
      if (failCount > 0) {
        logger.error(`${failCount} 项检查未通过，请修复后再试`)
      } else if (warnCount > 0) {
        logger.warn(`所有必要检查通过，${warnCount} 项警告`)
      } else {
        logger.success('所有检查通过，环境正常')
      }
    })
}

function checkCommand(name: string, command: string): CheckResult {
  try {
    const output = execSync(command, { encoding: 'utf-8', stdio: ['pipe', 'pipe', 'pipe'] }).trim()
    return { name, status: 'pass', message: output }
  } catch {
    return { name, status: 'fail', message: '未安装或不可用' }
  }
}
