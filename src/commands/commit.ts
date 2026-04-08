/**
 * repox commit — AI 生成 commit message
 */
import { Command } from 'commander'
import { confirm, input } from '@inquirer/prompts'
import ora from 'ora'
import chalk from 'chalk'
import { loadConfig } from '../core/config.js'
import { createAIClient, chat } from '../core/ai.js'
import { logger } from '../core/logger.js'
import { UserError } from '../core/error.js'
import { getStagedDiff, getStagedFiles, createCommit } from '../utils/git.js'

export function registerCommitCommand(program: Command): void {
  program
    .command('commit')
    .description('AI 分析暂存区变更，生成 commit message 并提交')
    .option('--dry-run', '仅生成 message，不执行 commit')
    .option('-y, --yes', '跳过确认，直接提交')
    .action(async (options) => {
      // 检查是否有 staged 变更
      const stagedFiles = getStagedFiles()
      if (stagedFiles.length === 0) {
        throw new UserError(
          '暂存区没有文件',
          '请先使用 git add 添加要提交的文件',
        )
      }

      logger.info(`暂存区有 ${stagedFiles.length} 个文件待提交:`)
      stagedFiles.forEach((f) => logger.plain(`  ${chalk.green('+')} ${f}`))
      logger.newline()

      // 获取 diff
      const diff = getStagedDiff()
      if (!diff) {
        throw new UserError('暂存区 diff 为空')
      }

      // 截断过长的 diff（避免 token 超限）
      const maxDiffLength = 8000
      const truncatedDiff = diff.length > maxDiffLength
        ? diff.slice(0, maxDiffLength) + '\n\n... (diff 过长，已截断)'
        : diff

      // 调用 AI 生成 commit message
      const spinner = ora('AI 正在分析变更...').start()

      const config = await loadConfig()
      const client = createAIClient(config)

      const messages = [
        {
          role: 'system' as const,
          content: `你是一个 Git commit message 生成专家。根据用户提供的 git diff，生成一条规范的 commit message。
要求：
- 使用 Conventional Commits 格式：<type>(<scope>): <description>
- type 从以下选择：feat, fix, docs, style, refactor, perf, test, chore
- scope 是可选的，表示影响范围
- description 用英文，首字母小写，不加句号
- 如果变更较复杂，可以加 body 说明（空一行后写）
- 只输出 commit message，不要其他解释文字`,
        },
        {
          role: 'user' as const,
          content: `变更文件: ${stagedFiles.join(', ')}\n\nDiff:\n${truncatedDiff}`,
        },
      ]

      const commitMessage = await chat(client, config.ai.model, messages)
      spinner.stop()

      // 展示生成的 message
      logger.plain(chalk.bold('生成的 commit message:'))
      logger.newline()
      logger.plain(chalk.yellow(`  ${commitMessage}`))
      logger.newline()

      if (options.dryRun) {
        logger.info('(dry-run 模式，不会执行 commit)')
        return
      }

      // 确认提交
      let finalMessage = commitMessage
      if (!options.yes) {
        const action = await confirm({
          message: '使用这条 commit message 提交？',
          default: true,
        })

        if (!action) {
          const edited = await input({
            message: '输入你的 commit message（留空取消）',
            default: commitMessage,
          })
          if (!edited) {
            logger.info('已取消')
            return
          }
          finalMessage = edited
        }
      }

      // 执行 commit
      try {
        createCommit(finalMessage)
        logger.success('提交成功')
      } catch (error) {
        throw new UserError(
          'git commit 执行失败',
          error instanceof Error ? error.message : undefined,
        )
      }
    })
}
