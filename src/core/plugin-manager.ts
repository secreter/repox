/**
 * 插件管理模块
 * 约定式插件发现：repox-plugin-<name> npm 包
 * 插件可以注册命令、Hook、扩展配置
 */
import { execSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { getGlobalConfigDir } from './config.js'
import { logger } from './logger.js'
import type { Command } from 'commander'

// 插件接口定义
export interface RepoxPlugin {
  name: string
  version: string
  description?: string
  // 注册命令
  registerCommands?: (program: Command) => void
  // 生命周期钩子
  hooks?: {
    beforeCommand?: (commandName: string) => Promise<void> | void
    afterCommand?: (commandName: string) => Promise<void> | void
    beforeScan?: () => Promise<void> | void
    afterScan?: (result: unknown) => Promise<void> | void
    beforeCommit?: (message: string) => Promise<string> | string
    afterCommit?: () => Promise<void> | void
  }
}

// 插件元信息
export interface PluginInfo {
  name: string
  version: string
  description: string
  installed: boolean
  path?: string
}

// 获取插件安装目录
function getPluginDir(): string {
  return path.join(getGlobalConfigDir(), 'plugins')
}

// 获取已安装插件列表
function getInstalledPluginNames(): string[] {
  const pluginDir = getPluginDir()
  const manifestPath = path.join(pluginDir, 'manifest.json')
  if (!fs.existsSync(manifestPath)) return []
  try {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'))
    return manifest.plugins || []
  } catch {
    return []
  }
}

// 更新插件清单
function updateManifest(plugins: string[]): void {
  const pluginDir = getPluginDir()
  fs.mkdirSync(pluginDir, { recursive: true })
  const manifestPath = path.join(pluginDir, 'manifest.json')
  fs.writeFileSync(manifestPath, JSON.stringify({ plugins }, null, 2) + '\n')
}

/**
 * 安装插件
 */
export function installPlugin(name: string): void {
  const fullName = name.startsWith('repox-plugin-') ? name : `repox-plugin-${name}`
  const pluginDir = getPluginDir()
  fs.mkdirSync(pluginDir, { recursive: true })

  logger.info(`安装插件 ${fullName}...`)

  try {
    execSync(`npm install ${fullName} --prefix "${pluginDir}"`, {
      stdio: 'pipe',
      encoding: 'utf-8',
    })
  } catch (error) {
    // 如果是 npm 安装失败（包不存在等），给出友好提示
    throw new Error(`插件 ${fullName} 安装失败。请确认包名是否正确。`)
  }

  const installed = getInstalledPluginNames()
  if (!installed.includes(fullName)) {
    installed.push(fullName)
    updateManifest(installed)
  }

  logger.success(`插件 ${fullName} 安装成功`)
}

/**
 * 卸载插件
 */
export function uninstallPlugin(name: string): void {
  const fullName = name.startsWith('repox-plugin-') ? name : `repox-plugin-${name}`
  const pluginDir = getPluginDir()

  logger.info(`卸载插件 ${fullName}...`)

  try {
    execSync(`npm uninstall ${fullName} --prefix "${pluginDir}"`, {
      stdio: 'pipe',
      encoding: 'utf-8',
    })
  } catch {
    // 即使 npm uninstall 失败，也从清单中移除
  }

  const installed = getInstalledPluginNames().filter((p) => p !== fullName)
  updateManifest(installed)

  logger.success(`插件 ${fullName} 已卸载`)
}

/**
 * 列出已安装插件
 */
export function listPlugins(): PluginInfo[] {
  const installed = getInstalledPluginNames()
  const pluginDir = getPluginDir()

  return installed.map((name) => {
    const pkgPath = path.join(pluginDir, 'node_modules', name, 'package.json')
    let version = 'unknown'
    let description = ''
    if (fs.existsSync(pkgPath)) {
      try {
        const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'))
        version = pkg.version || 'unknown'
        description = pkg.description || ''
      } catch { /* 忽略 */ }
    }
    return { name, version, description, installed: true, path: path.join(pluginDir, 'node_modules', name) }
  })
}

/**
 * 加载所有已安装插件
 */
export async function loadPlugins(): Promise<RepoxPlugin[]> {
  const installed = getInstalledPluginNames()
  const pluginDir = getPluginDir()
  const plugins: RepoxPlugin[] = []

  for (const name of installed) {
    try {
      const pluginPath = path.join(pluginDir, 'node_modules', name)
      const pkg = JSON.parse(fs.readFileSync(path.join(pluginPath, 'package.json'), 'utf-8'))
      const mainFile = pkg.main || 'index.js'
      const mainPath = path.join(pluginPath, mainFile)

      if (!fs.existsSync(mainPath)) {
        logger.warn(`插件 ${name} 入口文件不存在: ${mainFile}`)
        continue
      }

      const mod = await import(mainPath)
      const plugin: RepoxPlugin = mod.default || mod
      plugin.name = plugin.name || name
      plugin.version = plugin.version || pkg.version
      plugins.push(plugin)
      logger.debug(`已加载插件: ${name}@${plugin.version}`)
    } catch (error) {
      logger.warn(`插件 ${name} 加载失败: ${error instanceof Error ? error.message : '未知错误'}`)
    }
  }

  return plugins
}

/**
 * 执行插件 Hook
 */
export async function executeHook(
  plugins: RepoxPlugin[],
  hookName: keyof NonNullable<RepoxPlugin['hooks']>,
  ...args: unknown[]
): Promise<void> {
  for (const plugin of plugins) {
    const hook = plugin.hooks?.[hookName]
    if (typeof hook === 'function') {
      try {
        logger.debug(`执行 Hook: ${plugin.name}.${hookName}`)
        await (hook as (...a: unknown[]) => unknown)(...args)
      } catch (error) {
        logger.warn(`插件 ${plugin.name} 的 ${hookName} Hook 执行失败: ${error instanceof Error ? error.message : ''}`)
      }
    }
  }
}
