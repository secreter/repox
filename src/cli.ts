/**
 * CLI 主程序
 * 注册所有命令，配置全局选项
 */
import { Command } from 'commander'
import { setLogLevel } from './core/logger.js'
import { handleError } from './core/error.js'
import { registerInitCommand } from './commands/init.js'
import { registerScanCommand } from './commands/scan.js'
import { registerConfigCommand } from './commands/config.js'
import { registerAuthCommands } from './commands/auth.js'
import { registerExplainCommand } from './commands/explain.js'
import { registerCommitCommand } from './commands/commit.js'
import { registerReviewCommand } from './commands/review.js'
import { registerChangelogCommand } from './commands/changelog.js'
import { registerDepsCommand } from './commands/deps.js'
import { registerDoctorCommand } from './commands/doctor.js'
import { registerPluginCommand } from './commands/plugin.js'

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
    .option('--quiet', '静默模式，只输出必要信息')

  // 全局选项的前置处理
  program.hook('preAction', (thisCommand) => {
    const opts = thisCommand.opts()
    if (opts.debug) {
      setLogLevel('debug')
    } else if (opts.verbose) {
      setLogLevel('verbose')
    } else if (opts.quiet) {
      setLogLevel('quiet')
    }
  })

  // 注册所有命令
  registerInitCommand(program)
  registerScanCommand(program)
  registerConfigCommand(program)
  registerAuthCommands(program)
  registerExplainCommand(program)
  registerCommitCommand(program)
  registerReviewCommand(program)
  registerChangelogCommand(program)
  registerDepsCommand(program)
  registerDoctorCommand(program)
  registerPluginCommand(program)

  // 未知命令提示
  program.on('command:*', (operands) => {
    console.error(`未知命令: ${operands[0]}`)
    console.error(`运行 repox --help 查看可用命令`)
    process.exit(1)
  })

  return program
}

/**
 * 运行 CLI
 */
export async function run(argv?: string[]): Promise<void> {
  const program = createProgram()

  try {
    await program.parseAsync(argv ?? process.argv)
  } catch (error) {
    handleError(error)
  }
}
