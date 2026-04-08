/**
 * repox deps — 依赖检查
 */
import { Command } from 'commander'
import chalk from 'chalk'
import fs from 'node:fs'
import path from 'node:path'
import { execSync } from 'node:child_process'
import ora from 'ora'
import { logger } from '../core/logger.js'
import { UserError } from '../core/error.js'
import { formatList } from '../utils/format.js'
import type { OutputFormat } from '../utils/format.js'

interface DepInfo {
  name: string
  current: string
  latest: string
  status: 'up-to-date' | 'outdated' | 'unknown'
  type: 'prod' | 'dev'
}

export function registerDepsCommand(program: Command): void {
  const deps = program
    .command('deps')
    .description('依赖管理')

  deps
    .command('check')
    .description('检查依赖版本是否过期')
    .option('-f, --format <format>', '输出格式', 'table')
    .action(async (options) => {
      const format = options.format as OutputFormat
      const pkgPath = path.join(process.cwd(), 'package.json')

      if (!fs.existsSync(pkgPath)) {
        throw new UserError(
          '当前目录没有 package.json',
          '请在项目根目录下运行此命令',
        )
      }

      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'))
      const allDeps: Array<{ name: string; version: string; type: 'prod' | 'dev' }> = []

      for (const [name, version] of Object.entries(pkg.dependencies || {})) {
        allDeps.push({ name, version: version as string, type: 'prod' })
      }
      for (const [name, version] of Object.entries(pkg.devDependencies || {})) {
        allDeps.push({ name, version: version as string, type: 'dev' })
      }

      if (allDeps.length === 0) {
        logger.info('项目没有依赖')
        return
      }

      const spinner = ora(`检查 ${allDeps.length} 个依赖的版本...`).start()

      const results: DepInfo[] = []
      for (const dep of allDeps) {
        try {
          const output = execSync(`npm view ${dep.name} version`, {
            encoding: 'utf-8',
            stdio: ['pipe', 'pipe', 'pipe'],
            timeout: 10000,
          }).trim()

          const current = dep.version.replace(/[\^~>=<]/g, '')
          const isOutdated = current !== output

          results.push({
            name: dep.name,
            current: dep.version,
            latest: output,
            status: isOutdated ? 'outdated' : 'up-to-date',
            type: dep.type,
          })
        } catch {
          results.push({
            name: dep.name,
            current: dep.version,
            latest: '?',
            status: 'unknown',
            type: dep.type,
          })
        }
      }

      spinner.stop()

      const outdated = results.filter((r) => r.status === 'outdated')
      const upToDate = results.filter((r) => r.status === 'up-to-date')

      if (format === 'json') {
        logger.plain(JSON.stringify(results, null, 2))
        return
      }

      logger.title(`依赖检查报告 (${results.length} 个依赖)`)

      if (outdated.length > 0) {
        logger.plain(chalk.yellow(`\n${outdated.length} 个依赖可更新:`))
        const rows = outdated.map((d) => [
          d.name,
          d.type === 'dev' ? chalk.gray('dev') : 'prod',
          chalk.red(d.current),
          chalk.green(d.latest),
        ])
        logger.plain(formatList(['包名', '类型', '当前版本', '最新版本'], rows, format))
      }

      logger.newline()
      logger.plain(`${chalk.green('✔')} ${upToDate.length} 个已是最新  ${chalk.yellow('↑')} ${outdated.length} 个可更新`)
    })

  deps
    .command('audit')
    .description('检查依赖安全漏洞')
    .action(() => {
      logger.title('安全审计')

      try {
        const output = execSync('npm audit --json 2>/dev/null', {
          encoding: 'utf-8',
          cwd: process.cwd(),
          stdio: ['pipe', 'pipe', 'pipe'],
        })

        const result = JSON.parse(output)
        const vulns = result.metadata?.vulnerabilities || {}
        const total = (vulns.critical || 0) + (vulns.high || 0) + (vulns.moderate || 0) + (vulns.low || 0)

        if (total === 0) {
          logger.success('没有发现安全漏洞')
        } else {
          if (vulns.critical > 0) logger.plain(chalk.red(`  🔴 严重: ${vulns.critical}`))
          if (vulns.high > 0) logger.plain(chalk.red(`  🟠 高危: ${vulns.high}`))
          if (vulns.moderate > 0) logger.plain(chalk.yellow(`  🟡 中危: ${vulns.moderate}`))
          if (vulns.low > 0) logger.plain(chalk.gray(`  ⚪ 低危: ${vulns.low}`))
          logger.newline()
          logger.info('运行 npm audit fix 尝试自动修复')
        }
      } catch {
        logger.warn('安全审计执行失败（可能需要先安装依赖）')
      }
    })
}
