/**
 * repox scan — 扫描项目，生成项目画像
 */
import { Command } from 'commander'
import chalk from 'chalk'
import { scanProject } from '../core/scanner.js'
import { logger } from '../core/logger.js'
import { formatKeyValue, formatTree, extensionStatsToTree } from '../utils/format.js'
import type { OutputFormat } from '../utils/format.js'

export function registerScanCommand(program: Command): void {
  program
    .command('scan')
    .description('扫描仓库，生成项目画像')
    .option('-f, --format <format>', '输出格式: table / json / plain', 'table')
    .option('--path <path>', '指定扫描目录', process.cwd())
    .action((options) => {
      const format = options.format as OutputFormat
      const result = scanProject(options.path)

      if (format === 'json') {
        logger.plain(JSON.stringify(result, null, 2))
        return
      }

      logger.title(`项目画像: ${result.name}`)

      // 基本信息
      const basicInfo: Record<string, unknown> = {
        '项目名称': result.name,
        '项目路径': result.root,
        '包管理器': result.packageManager,
        '编程语言': result.language,
        '框架': result.frameworks.length > 0 ? result.frameworks : '(未检测到)',
        'TypeScript': result.hasTypeScript,
        '测试框架': result.hasTests,
        'Lint 配置': result.hasLint,
        'CI/CD': result.hasCi,
        '生产依赖': result.dependencies,
        '开发依赖': result.devDependencies,
      }

      logger.plain(formatKeyValue(basicInfo, format))

      // Git 信息
      if (result.git) {
        logger.newline()
        logger.plain(chalk.bold('Git 信息'))
        const gitInfo: Record<string, unknown> = {
          '当前分支': result.git.branch,
          '远程地址': result.git.remote || '(无)',
          '总提交数': result.git.totalCommits,
          '最近提交': result.git.lastCommit,
          '工作区状态': result.git.isDirty ? chalk.yellow('有未提交变更') : chalk.green('干净'),
          '未追踪文件': result.git.untracked,
        }
        logger.plain(formatKeyValue(gitInfo, format))
      }

      // 文件统计
      logger.newline()
      logger.plain(chalk.bold(`文件统计: ${result.fileStats.totalFiles} 个文件`))
      const tree = extensionStatsToTree(result.fileStats.byExtension)
      logger.plain(formatTree(tree))
    })
}
