/**
 * repox — AI 驱动的仓库助手 CLI
 * 入口文件
 */
import { run } from './cli.js'

// 优雅处理 Ctrl+C
process.on('SIGINT', () => {
  console.log('\n已中断')
  process.exit(130)
})

// 未捕获异常的兜底
process.on('uncaughtException', (error) => {
  console.error('发生意外错误:', error.message)
  if (process.env.DEBUG) {
    console.error(error.stack)
  }
  process.exit(1)
})

run()
