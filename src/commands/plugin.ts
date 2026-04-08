/**
 * repox plugin — 插件管理命令
 */
import { Command } from 'commander'
import chalk from 'chalk'
import { installPlugin, uninstallPlugin, listPlugins } from '../core/plugin-manager.js'
import { logger } from '../core/logger.js'
import { formatList } from '../utils/format.js'
import type { OutputFormat } from '../utils/format.js'

export function registerPluginCommand(program: Command): void {
  const plugin = program
    .command('plugin')
    .description('管理 repox 插件')

  // repox plugin install <name>
  plugin
    .command('install <name>')
    .alias('add')
    .description('安装插件（如 repox plugin install feishu）')
    .action((name: string) => {
      installPlugin(name)
    })

  // repox plugin uninstall <name>
  plugin
    .command('uninstall <name>')
    .alias('remove')
    .description('卸载插件')
    .action((name: string) => {
      uninstallPlugin(name)
    })

  // repox plugin list
  plugin
    .command('list')
    .alias('ls')
    .description('列出已安装的插件')
    .option('-f, --format <format>', '输出格式', 'table')
    .action((options) => {
      const format = options.format as OutputFormat
      const plugins = listPlugins()

      if (plugins.length === 0) {
        logger.info('没有安装任何插件')
        logger.info(`运行 ${chalk.cyan('repox plugin install <name>')} 安装插件`)
        return
      }

      if (format === 'json') {
        logger.plain(JSON.stringify(plugins, null, 2))
        return
      }

      logger.title(`已安装插件 (${plugins.length} 个)`)
      const rows = plugins.map((p) => [
        p.name,
        p.version,
        p.description || chalk.gray('(无描述)'),
      ])
      logger.plain(formatList(['名称', '版本', '描述'], rows, format))
    })
}
