/**
 * repox init — 交互式初始化项目配置
 */
import { Command } from 'commander'
import { input, select, confirm } from '@inquirer/prompts'
import { saveProjectConfig } from '../core/config.js'
import { logger } from '../core/logger.js'

export function registerInitCommand(program: Command): void {
  program
    .command('init')
    .description('交互式初始化项目配置，生成 .repoxrc 文件')
    .option('-y, --yes', '使用默认配置，跳过交互')
    .action(async (options) => {
      if (options.yes) {
        saveProjectConfig({
          ai: { model: 'doubao-1-5-pro-32k-250115' },
          output: { format: 'table', language: 'zh' },
        })
        logger.success('已使用默认配置生成 .repoxrc')
        return
      }

      logger.title('初始化 repox 项目配置')

      const model = await select({
        message: '选择 AI 模型',
        choices: [
          { name: 'doubao-1-5-pro-32k-250115 (豆包，推荐)', value: 'doubao-1-5-pro-32k-250115' },
          { name: 'gpt-4o', value: 'gpt-4o' },
          { name: 'claude-sonnet-4-20250514', value: 'claude-sonnet-4-20250514' },
          { name: '自定义', value: 'custom' },
        ],
      })

      let finalModel = model
      if (model === 'custom') {
        finalModel = await input({
          message: '输入模型名称',
          validate: (v) => (v.length > 0 ? true : '模型名称不能为空'),
        })
      }

      const language = await select({
        message: '选择默认语言',
        choices: [
          { name: '中文', value: 'zh' },
          { name: 'English', value: 'en' },
        ],
      })

      const format = await select({
        message: '选择默认输出格式',
        choices: [
          { name: '表格（适合人类阅读）', value: 'table' },
          { name: 'JSON（适合程序处理）', value: 'json' },
          { name: '纯文本', value: 'plain' },
        ],
      })

      const confirmSave = await confirm({
        message: '确认生成 .repoxrc 配置文件？',
        default: true,
      })

      if (!confirmSave) {
        logger.info('已取消')
        return
      }

      saveProjectConfig({
        ai: { model: finalModel },
        output: { format, language },
      })

      logger.success('配置文件已生成: .repoxrc')
      logger.info('你可以随时通过 repox config 命令修改配置')
    })
}
