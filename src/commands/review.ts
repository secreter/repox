/**
 * repox review — AI Code Review
 * 支持审查暂存区变更或指定文件
 */
import { Command } from 'commander'
import ora from 'ora'
import chalk from 'chalk'
import fs from 'node:fs'
import path from 'node:path'
import { loadConfig } from '../core/config.js'
import { createAIClient, chat, streamToStdout } from '../core/ai.js'
import { logger } from '../core/logger.js'
import { UserError } from '../core/error.js'
import { getStagedDiff, getStagedFiles, getAllDiff, getChangedFiles } from '../utils/git.js'

export function registerReviewCommand(program: Command): void {
  program
    .command('review')
    .description('AI Code Review')
    .option('--staged', '仅审查暂存区的变更')
    .option('--file <file>', '审查指定文件')
    .option('--no-stream', '关闭流式输出')
    .option('--tui', '启动全屏终端 UI 界面')
    .action(async (options) => {
      // TUI mode: launch full-screen terminal UI
      if (options.tui) {
        const { startReviewTui } = await import('../tui/app.js')
        await startReviewTui({ staged: options.staged })
        return
      }

      let diff: string
      let fileList: string[]

      if (options.file) {
        // 审查指定文件
        const filePath = path.resolve(options.file)
        if (!fs.existsSync(filePath)) {
          throw new UserError(`文件不存在: ${filePath}`)
        }
        const content = fs.readFileSync(filePath, 'utf-8')
        diff = content
        fileList = [options.file]
      } else if (options.staged) {
        // 审查暂存区
        diff = getStagedDiff()
        fileList = getStagedFiles()
      } else {
        // 审查所有变更
        diff = getAllDiff()
        fileList = getChangedFiles()
      }

      if (!diff || diff.trim().length === 0) {
        throw new UserError(
          '没有找到可审查的变更',
          options.staged
            ? '暂存区为空，请先 git add 文件'
            : '工作区没有未提交的变更',
        )
      }

      logger.info(`准备审查 ${fileList.length} 个文件的变更`)

      // 截断过长的 diff
      const maxLength = 12000
      const truncatedDiff = diff.length > maxLength
        ? diff.slice(0, maxLength) + '\n\n... (内容过长，已截断)'
        : diff

      const config = await loadConfig()
      const client = createAIClient(config)

      const isFileReview = !!options.file

      const messages = [
        {
          role: 'system' as const,
          content: `你是一位资深的代码审查专家，拥有多年大厂 Code Review 经验。
请对用户提供的${isFileReview ? '代码' : '代码变更（git diff）'}进行审查。

审查维度：
1. **正确性** — 逻辑是否正确，是否有潜在的 bug
2. **安全性** — 是否有注入、XSS、敏感信息泄露等安全隐患
3. **性能** — 是否有明显的性能问题
4. **可读性** — 命名、结构、注释是否清晰
5. **最佳实践** — 是否符合语言/框架的惯用写法

输出格式：
- 先给出总体评价（一两句话）
- 然后按严重程度分类列出问题：🔴 严重 / 🟡 建议 / 🟢 亮点
- 每个问题指出具体位置和改进建议
- 用中文回答，代码部分保持英文`,
        },
        {
          role: 'user' as const,
          content: isFileReview
            ? `请审查以下文件:\n\n文件: ${options.file}\n\n\`\`\`\n${truncatedDiff}\n\`\`\``
            : `变更文件: ${fileList.join(', ')}\n\nDiff:\n${truncatedDiff}`,
        },
      ]

      if (options.stream) {
        logger.title('Code Review')
        await streamToStdout(client, config.ai.model, messages)
      } else {
        const spinner = ora('AI 正在审查代码...').start()
        const result = await chat(client, config.ai.model, messages)
        spinner.stop()
        logger.title('Code Review')
        logger.plain(result)
      }
    })
}
