/**
 * 第 3 章：repox init — 交互式初始化
 * 演示 select / input / confirm 三种交互组件 + ora spinner
 */
import { Command } from 'commander'
import { input, select, confirm } from '@inquirer/prompts'
import ora from 'ora'
import fs from 'node:fs'

export function registerInitCommand(program: Command): void {
  program
    .command('init')
    .description('交互式初始化项目配置')
    .option('-y, --yes', '使用默认配置，跳过交互')
    .action(async (options) => {
      if (options.yes) {
        const config = { ai: { model: 'doubao-1-5-pro-32k-250115' }, output: { format: 'table' } }
        fs.writeFileSync('.repoxrc', JSON.stringify(config, null, 2) + '\n')
        console.log('✔ 已使用默认配置生成 .repoxrc')
        return
      }

      console.log('\n初始化 repox 项目配置\n')

      // select 组件：选择 AI 模型
      const model = await select({
        message: '选择 AI 模型',
        choices: [
          { name: 'doubao-1-5-pro-32k-250115 (豆包，推荐)', value: 'doubao-1-5-pro-32k-250115' },
          { name: 'gpt-4o', value: 'gpt-4o' },
          { name: '自定义', value: 'custom' },
        ],
      })

      let finalModel = model
      if (model === 'custom') {
        // input 组件：输入自定义模型名
        finalModel = await input({
          message: '输入模型名称',
          validate: (v) => (v.length > 0 ? true : '不能为空'),
        })
      }

      const format = await select({
        message: '默认输出格式',
        choices: [
          { name: '表格', value: 'table' },
          { name: 'JSON', value: 'json' },
          { name: '纯文本', value: 'plain' },
        ],
      })

      // confirm 组件：确认
      const ok = await confirm({ message: '确认生成 .repoxrc？', default: true })

      if (!ok) {
        console.log('已取消')
        return
      }

      // ora spinner：模拟耗时操作
      const spinner = ora('生成配置文件...').start()
      await new Promise((r) => setTimeout(r, 500))
      spinner.succeed('配置文件已生成')

      const config = { ai: { model: finalModel }, output: { format } }
      fs.writeFileSync('.repoxrc', JSON.stringify(config, null, 2) + '\n')

      console.log('\n运行 repox config list 查看完整配置')
    })
}
