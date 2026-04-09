/**
 * 第 5 章：配置管理核心代码（简化版）
 * 完整实现见项目根目录 src/core/config.ts
 */
import { cosmiconfig } from 'cosmiconfig'
import { z } from 'zod'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'

// 配置 schema — 用 zod 定义配置结构和默认值
export const configSchema = z.object({
  ai: z.object({
    apiKey: z.string().optional(),
    baseUrl: z.string().default('https://ark.cn-beijing.volces.com/api/v3'),
    model: z.string().default('doubao-1-5-pro-32k-250115'),
  }).default({}),
  github: z.object({
    token: z.string().optional(),
  }).default({}),
  output: z.object({
    format: z.enum(['table', 'json', 'plain']).default('table'),
    language: z.enum(['zh', 'en']).default('zh'),
  }).default({}),
  plugins: z.array(z.string()).default([]),
})

export type RepoxConfig = z.infer<typeof configSchema>
export const DEFAULT_CONFIG: RepoxConfig = configSchema.parse({})

// XDG 规范：全局配置存放在 ~/.config/repox/
export function getGlobalConfigDir(): string {
  const base = process.env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config')
  return path.join(base, 'repox')
}

export function getGlobalConfigPath(): string {
  return path.join(getGlobalConfigDir(), 'config.json')
}

// 加载配置：默认 < 全局 < 项目 < 环境变量
export async function loadConfig(cwd?: string): Promise<RepoxConfig> {
  const explorer = cosmiconfig('repox', {
    searchPlaces: ['.repoxrc', '.repoxrc.json', '.repoxrc.yaml'],
  })

  let globalConfig: Record<string, unknown> = {}
  const globalPath = getGlobalConfigPath()
  if (fs.existsSync(globalPath)) {
    try { globalConfig = JSON.parse(fs.readFileSync(globalPath, 'utf-8')) } catch {}
  }

  let projectConfig: Record<string, unknown> = {}
  try {
    const result = await explorer.search(cwd)
    if (result && !result.isEmpty) projectConfig = result.config as Record<string, unknown>
  } catch {}

  const merged = { ...JSON.parse(JSON.stringify(DEFAULT_CONFIG)), ...globalConfig, ...projectConfig }

  // 环境变量覆盖
  if (process.env.REPOX_AI_API_KEY) merged.ai = { ...merged.ai, apiKey: process.env.REPOX_AI_API_KEY }
  if (process.env.REPOX_AI_MODEL) merged.ai = { ...merged.ai, model: process.env.REPOX_AI_MODEL }

  return configSchema.parse(merged)
}

// 读取配置字段（点号路径）
export function getConfigValue(config: RepoxConfig, keyPath: string): unknown {
  const keys = keyPath.split('.')
  let current: unknown = config
  for (const key of keys) {
    if (current === null || typeof current !== 'object') return undefined
    current = (current as Record<string, unknown>)[key]
  }
  return current
}

// 保存全局配置
export function saveGlobalConfig(config: Record<string, unknown>): void {
  const dir = getGlobalConfigDir()
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, 'config.json'), JSON.stringify(config, null, 2) + '\n')
}
