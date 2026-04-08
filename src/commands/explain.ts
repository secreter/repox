/**
 * repox explain <file> — AI 解读代码
 */
import { Command } from 'commander'
import fs from 'node:fs'
import path from 'node:path'
import ora from 'ora'
import { loadConfig } from '../core/config.js'
import { createAIClient, streamToStdout } from '../core/ai.js'
import { logger } from '../core/logger.js'
import { UserError } from '../core/error.js'

export function registerExplainCommand(program: Command): void {
  program
    .command('explain <file>')
    .description('AI 解读指定文件的代码')
    .option('--no-stream', '关闭流式输出')
    .option('-l, --language <lang>', '输出语言', 'zh')
    .action(async (file: string, options) => {
      const filePath = path.resolve(file)

      if (!fs.existsSync(filePath)) {
        throw new UserError(`文件不存在: ${filePath}`)
      }

      const stat = fs.statSync(filePath)
      if (stat.size > 100 * 1024) {
        throw new UserError('文件过大（超过 100KB），请指定一个更小的文件')
      }

      const content = fs.readFileSync(filePath, 'utf-8')
      const ext = path.extname(file)
      const config = await loadConfig()
      const client = createAIClient(config)

      const langInstruction = options.language === 'zh'
        ? '请用中文回答。'
        : 'Please answer in English.'

      const messages = [
        {
          role: 'system' as const,
          content: `你是一个资深的代码审查专家。用户会给你一段代码，请你解读这段代码的功能、设计思路和关键实现细节。${langInstruction}
要求：
- 先用一句话总结这段代码的核心作用
- 再逐段分析关键逻辑
- 指出值得关注的设计模式或技巧
- 如果有潜在问题或改进空间，也一并指出
保持简洁，不要重复代码。`,
        },
        {
          role: 'user' as const,
          content: `请解读以下代码：\n\n文件: ${file}\n\n\`\`\`${ext.replace('.', '')}\n${content}\n\`\`\``,
        },
      ]

      if (options.stream) {
        logger.title(`代码解读: ${file}`)
        await streamToStdout(client, config.ai.model, messages)
      } else {
        const spinner = ora('AI 正在分析代码...').start()
        const { chat } = await import('../core/ai.js')
        const result = await chat(client, config.ai.model, messages)
        spinner.stop()
        logger.title(`代码解读: ${file}`)
        logger.plain(result)
      }
    })
}
