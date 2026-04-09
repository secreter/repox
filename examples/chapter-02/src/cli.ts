/**
 * 第 2 章：Commander.js 命令注册
 */
import { Command } from 'commander'

export function createProgram(): Command {
  const program = new Command()

  program
    .name('repox')
    .description('AI 驱动的仓库助手 — 让日常开发更高效')
    .version('0.1.0', '-v, --version')

  // 全局选项
  program
    .option('--verbose', '输出详细日志')
    .option('--debug', '输出调试日志')
    .option('--quiet', '静默模式')

  // scan 子命令
  program
    .command('scan')
    .description('扫描仓库，生成项目画像')
    .option('-f, --format <format>', '输出格式: table / json / plain', 'table')
    .action((options) => {
      console.log(`扫描项目... (格式: ${options.format})`)
      console.log('（完整实现见后续章节）')
    })

  // explain 子命令骨架
  program
    .command('explain <file>')
    .description('AI 解读代码')
    .action((file) => {
      console.log(`解读文件: ${file}`)
      console.log('（AI 功能见第 8 章）')
    })

  // commit 子命令骨架
  program
    .command('commit')
    .description('AI 生成 commit message')
    .option('--dry-run', '仅生成不提交')
    .action(() => {
      console.log('生成 commit message...')
      console.log('（AI 功能见第 8 章）')
    })

  // review 子命令骨架
  program
    .command('review')
    .description('AI Code Review')
    .option('--staged', '仅审查暂存区')
    .action(() => {
      console.log('Code Review...')
      console.log('（AI 功能见第 9 章）')
    })

  // 未知命令提示
  program.on('command:*', (operands) => {
    console.error(`未知命令: ${operands[0]}`)
    console.error('运行 repox --help 查看可用命令')
    process.exit(1)
  })

  return program
}

export async function run(argv?: string[]): Promise<void> {
  const program = createProgram()
  await program.parseAsync(argv ?? process.argv)
}
