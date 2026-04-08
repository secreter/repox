/**
 * 统一错误处理模块
 * 将错误分为用户错误、网络错误、系统错误三类
 */
import chalk from 'chalk'
import { getLogLevel } from './logger.js'

// 用户错误：参数不对、配置缺失等，不需要 stack trace
export class UserError extends Error {
  constructor(
    message: string,
    public hint?: string,
  ) {
    super(message)
    this.name = 'UserError'
  }
}

// 网络错误：API 调用失败、超时等
export class NetworkError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public url?: string,
  ) {
    super(message)
    this.name = 'NetworkError'
  }
}

// 退出码规范
export const ExitCode = {
  SUCCESS: 0,
  GENERAL_ERROR: 1,
  USAGE_ERROR: 2,
  NOT_FOUND: 127,
  INTERRUPTED: 130,
} as const

/**
 * 全局错误处理器，作为 CLI 的顶层兜底
 */
export function handleError(error: unknown): never {
  if (error instanceof UserError) {
    console.error(chalk.red('✖'), error.message)
    if (error.hint) {
      console.error(chalk.gray('  提示:'), error.hint)
    }
    process.exit(ExitCode.USAGE_ERROR)
  } else if (error instanceof NetworkError) {
    console.error(chalk.red('✖'), `网络请求失败: ${error.message}`)
    if (error.url) {
      console.error(chalk.gray('  请求地址:'), error.url)
    }
    if (error.statusCode) {
      console.error(chalk.gray('  状态码:'), error.statusCode)
    }
    process.exit(ExitCode.GENERAL_ERROR)
  } else if (error instanceof Error) {
    console.error(chalk.red('✖'), `发生意外错误: ${error.message}`)
    if (getLogLevel() === 'debug') {
      console.error(chalk.gray(error.stack ?? ''))
    } else {
      console.error(chalk.gray('  使用 --debug 查看完整错误信息'))
    }
    process.exit(ExitCode.GENERAL_ERROR)
  } else {
    console.error(chalk.red('✖'), '发生未知错误')
    process.exit(ExitCode.GENERAL_ERROR)
  }
}
