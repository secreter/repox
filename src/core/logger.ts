/**
 * 统一日志模块
 * 提供语义化的输出方法，支持 verbose / debug / quiet 模式
 */
import chalk from 'chalk'

export type LogLevel = 'quiet' | 'normal' | 'verbose' | 'debug'

let currentLevel: LogLevel = 'normal'

const LEVEL_PRIORITY: Record<LogLevel, number> = {
  quiet: 0,
  normal: 1,
  verbose: 2,
  debug: 3,
}

export function setLogLevel(level: LogLevel): void {
  currentLevel = level
}

export function getLogLevel(): LogLevel {
  return currentLevel
}

function shouldLog(level: LogLevel): boolean {
  return LEVEL_PRIORITY[currentLevel] >= LEVEL_PRIORITY[level]
}

export const logger = {
  // 始终输出（除非 quiet 模式下也要输出的关键信息）
  info(message: string): void {
    if (shouldLog('normal')) {
      console.log(chalk.blue('ℹ'), message)
    }
  },

  success(message: string): void {
    if (shouldLog('normal')) {
      console.log(chalk.green('✔'), message)
    }
  },

  warn(message: string): void {
    if (shouldLog('normal')) {
      console.error(chalk.yellow('⚠'), message)
    }
  },

  error(message: string): void {
    // 错误始终输出
    console.error(chalk.red('✖'), message)
  },

  // 仅 verbose 以上输出
  verbose(message: string): void {
    if (shouldLog('verbose')) {
      console.log(chalk.gray('▸'), chalk.gray(message))
    }
  },

  // 仅 debug 模式输出
  debug(message: string): void {
    if (shouldLog('debug')) {
      console.log(chalk.magenta('🔍'), chalk.gray(message))
    }
  },

  // 无前缀的纯文本输出
  plain(message: string): void {
    if (shouldLog('normal')) {
      console.log(message)
    }
  },

  // 空行
  newline(): void {
    if (shouldLog('normal')) {
      console.log()
    }
  },

  // 标题行
  title(message: string): void {
    if (shouldLog('normal')) {
      console.log()
      console.log(chalk.bold(message))
      console.log(chalk.gray('─'.repeat(Math.min(message.length * 2, 60))))
    }
  },
}
