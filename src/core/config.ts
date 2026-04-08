/**
 * 配置管理模块
 * 三层配置合并：默认值 < 全局配置(~/.config/repox) < 项目配置(.repoxrc)
 * 环境变量和命令行参数优先级最高，由调用方处理
 */
import { cosmiconfig } from 'cosmiconfig'
import { z } from 'zod'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'

// 配置 schema
export const configSchema = z.object({
  // AI 相关
  ai: z.object({
    apiKey: z.string().optional(),
    baseUrl: z.string().default('https://ark.cn-beijing.volces.com/api/v3'),
    model: z.string().default('doubao-1-5-pro-32k-250115'),
  }).default({}),

  // GitHub 相关
  github: z.object({
    token: z.string().optional(),
    apiUrl: z.string().default('https://api.github.com'),
  }).default({}),

  // 输出偏好
  output: z.object({
    format: z.enum(['table', 'json', 'plain']).default('table'),
    color: z.boolean().default(true),
    language: z.enum(['zh', 'en']).default('zh'),
  }).default({}),

  // 插件
  plugins: z.array(z.string()).default([]),
})

export type RepoxConfig = z.infer<typeof configSchema>

// 默认配置
export const DEFAULT_CONFIG: RepoxConfig = configSchema.parse({})

// 全局配置目录（XDG 规范）
export function getGlobalConfigDir(): string {
  const xdgConfig = process.env.XDG_CONFIG_HOME
  const base = xdgConfig || path.join(os.homedir(), '.config')
  return path.join(base, 'repox')
}

// 全局配置文件路径
export function getGlobalConfigPath(): string {
  return path.join(getGlobalConfigDir(), 'config.json')
}

/**
 * 加载并合并配置
 * 优先级：项目配置 > 全局配置 > 默认值
 */
export async function loadConfig(cwd?: string): Promise<RepoxConfig> {
  const explorer = cosmiconfig('repox', {
    searchPlaces: [
      '.repoxrc',
      '.repoxrc.json',
      '.repoxrc.yaml',
      '.repoxrc.yml',
      'repox.config.js',
    ],
  })

  // 读取全局配置
  let globalConfig: Record<string, unknown> = {}
  const globalPath = getGlobalConfigPath()
  if (fs.existsSync(globalPath)) {
    try {
      const content = fs.readFileSync(globalPath, 'utf-8')
      globalConfig = JSON.parse(content)
    } catch {
      // 全局配置解析失败时忽略
    }
  }

  // 搜索项目配置
  let projectConfig: Record<string, unknown> = {}
  try {
    const result = await explorer.search(cwd)
    if (result && !result.isEmpty) {
      projectConfig = result.config as Record<string, unknown>
    }
  } catch {
    // 项目配置搜索失败时忽略
  }

  // 合并配置：默认 < 全局 < 项目（深拷贝默认值，避免突变）
  const merged = deepMerge(JSON.parse(JSON.stringify(DEFAULT_CONFIG)), globalConfig, projectConfig)

  // 环境变量覆盖
  if (process.env.REPOX_AI_API_KEY) {
    (merged as Record<string, Record<string, unknown>>).ai ??= {}
    ;(merged as Record<string, Record<string, unknown>>).ai.apiKey = process.env.REPOX_AI_API_KEY
  }
  if (process.env.REPOX_AI_BASE_URL) {
    (merged as Record<string, Record<string, unknown>>).ai ??= {}
    ;(merged as Record<string, Record<string, unknown>>).ai.baseUrl = process.env.REPOX_AI_BASE_URL
  }
  if (process.env.REPOX_AI_MODEL) {
    (merged as Record<string, Record<string, unknown>>).ai ??= {}
    ;(merged as Record<string, Record<string, unknown>>).ai.model = process.env.REPOX_AI_MODEL
  }
  if (process.env.GITHUB_TOKEN) {
    (merged as Record<string, Record<string, unknown>>).github ??= {}
    ;(merged as Record<string, Record<string, unknown>>).github.token = process.env.GITHUB_TOKEN
  }

  return configSchema.parse(merged)
}

/**
 * 写入全局配置
 */
export function saveGlobalConfig(config: Partial<RepoxConfig>): void {
  const dir = getGlobalConfigDir()
  fs.mkdirSync(dir, { recursive: true })
  const configPath = getGlobalConfigPath()

  let existing: Record<string, unknown> = {}
  if (fs.existsSync(configPath)) {
    try {
      existing = JSON.parse(fs.readFileSync(configPath, 'utf-8'))
    } catch {
      // 忽略
    }
  }

  const merged = deepMerge(existing, config)
  fs.writeFileSync(configPath, JSON.stringify(merged, null, 2) + '\n', 'utf-8')
}

/**
 * 写入项目配置
 */
export function saveProjectConfig(config: Record<string, unknown>, cwd?: string): void {
  const dir = cwd || process.cwd()
  const configPath = path.join(dir, '.repoxrc')
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2) + '\n', 'utf-8')
}

/**
 * 读取配置中的某个字段（点号分隔路径）
 */
export function getConfigValue(config: RepoxConfig, keyPath: string): unknown {
  const keys = keyPath.split('.')
  let current: unknown = config
  for (const key of keys) {
    if (current === null || current === undefined || typeof current !== 'object') {
      return undefined
    }
    current = (current as Record<string, unknown>)[key]
  }
  return current
}

/**
 * 深度合并对象
 */
function deepMerge(...objects: Record<string, unknown>[]): Record<string, unknown> {
  const result: Record<string, unknown> = {}
  for (const obj of objects) {
    for (const [key, value] of Object.entries(obj)) {
      if (
        value !== null &&
        typeof value === 'object' &&
        !Array.isArray(value) &&
        result[key] !== null &&
        typeof result[key] === 'object' &&
        !Array.isArray(result[key])
      ) {
        result[key] = deepMerge(
          result[key] as Record<string, unknown>,
          value as Record<string, unknown>,
        )
      } else {
        result[key] = value
      }
    }
  }
  return result
}
