/**
 * repox config — 配置管理命令
 */
import { Command } from 'commander'
import chalk from 'chalk'
import { loadConfig, getConfigValue, saveGlobalConfig, getGlobalConfigPath } from '../core/config.js'
import { logger } from '../core/logger.js'

export function registerConfigCommand(program: Command): void {
  const config = program
    .command('config')
    .description('管理 repox 配置')

  // repox config list
  config
    .command('list')
    .alias('ls')
    .description('列出当前生效的所有配置')
    .action(async () => {
      const cfg = await loadConfig()
      logger.title('当前配置')
      printConfig(cfg, '')
    })

  // repox config get <key>
  config
    .command('get <key>')
    .description('获取指定配置项的值（如 ai.model）')
    .action(async (key: string) => {
      const cfg = await loadConfig()
      const value = getConfigValue(cfg, key)
      if (value === undefined) {
        logger.warn(`配置项 ${key} 不存在`)
      } else {
        logger.plain(typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value))
      }
    })

  // repox config set <key> <value>
  config
    .command('set <key> <value>')
    .description('设置全局配置项（如 repox config set ai.model gpt-4o）')
    .action((key: string, value: string) => {
      const keys = key.split('.')
      const obj: Record<string, unknown> = {}

      let current: Record<string, unknown> = obj
      for (let i = 0; i < keys.length - 1; i++) {
        current[keys[i]] = {}
        current = current[keys[i]] as Record<string, unknown>
      }

      // 尝试解析为 JSON（布尔值、数字等）
      let parsedValue: unknown = value
      try {
        parsedValue = JSON.parse(value)
      } catch {
        // 保持字符串原样
      }
      current[keys[keys.length - 1]] = parsedValue

      saveGlobalConfig(obj)
      logger.success(`已设置 ${key} = ${value}`)
    })

  // repox config reset
  config
    .command('reset')
    .description('重置配置为默认值')
    .action(() => {
      saveGlobalConfig({})
      logger.success('配置已重置为默认值')
    })

  // repox config path
  config
    .command('path')
    .description('显示全局配置文件路径')
    .action(() => {
      logger.plain(getGlobalConfigPath())
    })
}

// 递归打印配置
function printConfig(obj: unknown, prefix: string): void {
  if (obj === null || obj === undefined) return
  if (typeof obj !== 'object' || Array.isArray(obj)) {
    // 叶子节点
    const display = Array.isArray(obj)
      ? obj.length > 0 ? obj.join(', ') : chalk.gray('(空)')
      : String(obj)
    logger.plain(`  ${chalk.cyan(prefix)} = ${display}`)
    return
  }
  for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
    const path = prefix ? `${prefix}.${key}` : key
    if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      printConfig(value, path)
    } else {
      const display = value === undefined || value === null
        ? chalk.gray('(未设置)')
        : Array.isArray(value)
          ? value.length > 0 ? value.join(', ') : chalk.gray('(空)')
          : String(value)
      logger.plain(`  ${chalk.cyan(path)} = ${display}`)
    }
  }
}
