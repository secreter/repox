/**
 * 第 10 章：统一错误处理（简化版）
 * 完整实现见项目根目录 src/core/error.ts
 */
import chalk from 'chalk'

// 用户错误：参数、配置等问题，不需要 stack trace
export class UserError extends Error {
  constructor(message: string, public hint?: string) {
    super(message)
    this.name = 'UserError'
  }
}

// 网络错误：API 调用失败
export class NetworkError extends Error {
  constructor(message: string, public statusCode?: number, public url?: string) {
    super(message)
    this.name = 'NetworkError'
  }
}

// 退出码规范
export const ExitCode = {
  SUCCESS: 0,
  GENERAL_ERROR: 1,
  USAGE_ERROR: 2,
  INTERRUPTED: 130,
} as const

// 全局错误处理器
export function handleError(error: unknown): never {
  if (error instanceof UserError) {
    console.error(chalk.red('✖'), error.message)
    if (error.hint) console.error(chalk.gray('  提示:'), error.hint)
    process.exit(ExitCode.USAGE_ERROR)
  } else if (error instanceof NetworkError) {
    console.error(chalk.red('✖'), `网络请求失败: ${error.message}`)
    if (error.url) console.error(chalk.gray('  请求地址:'), error.url)
    if (error.statusCode) console.error(chalk.gray('  状态码:'), error.statusCode)
    process.exit(ExitCode.GENERAL_ERROR)
  } else if (error instanceof Error) {
    console.error(chalk.red('✖'), `发生意外错误: ${error.message}`)
    console.error(chalk.gray('  使用 --debug 查看完整错误信息'))
    process.exit(ExitCode.GENERAL_ERROR)
  } else {
    console.error(chalk.red('✖'), '发生未知错误')
    process.exit(ExitCode.GENERAL_ERROR)
  }
}
