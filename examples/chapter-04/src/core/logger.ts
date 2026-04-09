/**
 * 第 4 章：统一日志模块
 * 完整代码见项目根目录 src/core/logger.ts
 */
import chalk from 'chalk'

export type LogLevel = 'quiet' | 'normal' | 'verbose' | 'debug'

let currentLevel: LogLevel = 'normal'

const LEVEL_PRIORITY: Record<LogLevel, number> = {
  quiet: 0, normal: 1, verbose: 2, debug: 3,
}

export function setLogLevel(level: LogLevel): void { currentLevel = level }
export function getLogLevel(): LogLevel { return currentLevel }
function shouldLog(level: LogLevel): boolean {
  return LEVEL_PRIORITY[currentLevel] >= LEVEL_PRIORITY[level]
}

export const logger = {
  info(msg: string) { if (shouldLog('normal')) console.log(chalk.blue('ℹ'), msg) },
  success(msg: string) { if (shouldLog('normal')) console.log(chalk.green('✔'), msg) },
  warn(msg: string) { if (shouldLog('normal')) console.error(chalk.yellow('⚠'), msg) },
  error(msg: string) { console.error(chalk.red('✖'), msg) },
  verbose(msg: string) { if (shouldLog('verbose')) console.log(chalk.gray('▸'), chalk.gray(msg)) },
  debug(msg: string) { if (shouldLog('debug')) console.log(chalk.magenta('🔍'), chalk.gray(msg)) },
  plain(msg: string) { if (shouldLog('normal')) console.log(msg) },
  newline() { if (shouldLog('normal')) console.log() },
  title(msg: string) {
    if (shouldLog('normal')) {
      console.log()
      console.log(chalk.bold(msg))
      console.log(chalk.gray('─'.repeat(Math.min(msg.length * 2, 60))))
    }
  },
}
