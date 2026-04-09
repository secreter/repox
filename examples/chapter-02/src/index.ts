/**
 * 第 2 章：使用 Commander.js 构建命令体系
 */
import { run } from './cli.js'

process.on('SIGINT', () => {
  console.log('\n已中断')
  process.exit(130)
})

run()
