/**
 * 第 1 章：Hello World CLI
 * 理解 CLI 的基本结构：入口文件、参数读取、退出码
 */

// 读取命令行参数
const args = process.argv.slice(2)

if (args.includes('--help') || args.includes('-h')) {
  console.log(`
repox - AI 驱动的仓库助手

用法:
  repox [选项]

选项:
  -h, --help      显示帮助信息
  -v, --version   显示版本号
`)
  process.exit(0)
}

if (args.includes('--version') || args.includes('-v')) {
  console.log('0.0.1')
  process.exit(0)
}

console.log('repox: AI 驱动的仓库助手 CLI')
console.log('运行 repox --help 查看可用命令')

// 优雅处理 Ctrl+C
process.on('SIGINT', () => {
  console.log('\n已中断')
  process.exit(130)
})
