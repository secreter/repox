/**
 * repox changelog — AI 生成 CHANGELOG
 */
import { Command } from 'commander'
import ora from 'ora'
import chalk from 'chalk'
import fs from 'node:fs'
import { loadConfig } from '../core/config.js'
import { createAIClient, chat, streamToStdout } from '../core/ai.js'
import { logger } from '../core/logger.js'
import { UserError } from '../core/error.js'
import { getRecentCommits, getCommitsBetween } from '../utils/git.js'

export function registerChangelogCommand(program: Command): void {
  program
    .command('changelog')
    .description('AI 根据 commit 历史生成 CHANGELOG')
    .option('--from <ref>', '起始 commit/tag（如 v1.0.0）')
    .option('--to <ref>', '结束 commit/tag', 'HEAD')
    .option('-n, --count <number>', '最近 N 条 commit', '20')
    .option('--no-stream', '关闭流式输出')
    .option('-o, --output <file>', '输出到文件')
    .action(async (options) => {
      let commits
      if (options.from) {
        commits = getCommitsBetween(options.from, options.to)
        if (commits.length === 0) {
          throw new UserError(`${options.from}..${options.to} 之间没有 commit`)
        }
      } else {
        const count = parseInt(options.count, 10)
        const recent = getRecentCommits(count)
        commits = recent.map((c) => ({ hash: c.hash, message: c.message }))
      }

      logger.info(`分析 ${commits.length} 条 commit...`)

      const commitList = commits
        .map((c) => `- ${c.hash.slice(0, 7)} ${c.message}`)
        .join('\n')

      const config = await loadConfig()
      const client = createAIClient(config)

      const messages = [
        {
          role: 'system' as const,
          content: `你是一个 CHANGELOG 生成专家。根据提供的 git commit 列表，生成结构化的变更日志。

要求：
- 按照 Keep a Changelog 格式分类：Added / Changed / Fixed / Removed
- 合并同类变更，不要逐条翻译 commit
- 用中文描述变更内容
- 忽略 merge commit 和格式化提交
- 输出纯 Markdown 格式
- 不要包含 commit hash`,
        },
        {
          role: 'user' as const,
          content: `请根据以下 commit 记录生成 CHANGELOG:\n\n${commitList}`,
        },
      ]

      let result: string

      if (options.stream && !options.output) {
        logger.title('CHANGELOG')
        result = await streamToStdout(client, config.ai.model, messages)
      } else {
        const spinner = ora('AI 正在生成 CHANGELOG...').start()
        result = await chat(client, config.ai.model, messages)
        spinner.stop()

        if (!options.output) {
          logger.title('CHANGELOG')
          logger.plain(result)
        }
      }

      if (options.output) {
        fs.writeFileSync(options.output, result!, 'utf-8')
        logger.success(`CHANGELOG 已写入 ${options.output}`)
      }
    })
}
