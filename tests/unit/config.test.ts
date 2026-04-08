import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {
  loadConfig,
  saveGlobalConfig,
  saveProjectConfig,
  getConfigValue,
  getGlobalConfigDir,
  DEFAULT_CONFIG,
} from '../../src/core/config.js'

describe('Config', () => {
  const tmpDir = path.join(os.tmpdir(), `repox-test-${Date.now()}`)
  const originalEnv = { ...process.env }

  beforeEach(() => {
    fs.mkdirSync(tmpDir, { recursive: true })
    // 避免测试影响真实配置
    process.env.XDG_CONFIG_HOME = path.join(tmpDir, '.config')
    delete process.env.REPOX_AI_API_KEY
    delete process.env.REPOX_AI_BASE_URL
    delete process.env.REPOX_AI_MODEL
    delete process.env.GITHUB_TOKEN
  })

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true })
    process.env = { ...originalEnv }
  })

  it('默认配置包含合理的默认值', () => {
    expect(DEFAULT_CONFIG.ai.baseUrl).toBe('https://ark.cn-beijing.volces.com/api/v3')
    expect(DEFAULT_CONFIG.ai.model).toBe('doubao-1-5-pro-32k-250115')
    expect(DEFAULT_CONFIG.output.format).toBe('table')
    expect(DEFAULT_CONFIG.output.language).toBe('zh')
    expect(DEFAULT_CONFIG.plugins).toEqual([])
  })

  it('loadConfig 在无配置文件时返回默认配置', async () => {
    const config = await loadConfig(tmpDir)
    expect(config.ai.model).toBe('doubao-1-5-pro-32k-250115')
    expect(config.output.format).toBe('table')
  })

  it('环境变量覆盖配置', async () => {
    process.env.REPOX_AI_API_KEY = 'test-key-123'
    process.env.REPOX_AI_MODEL = 'custom-model'
    process.env.GITHUB_TOKEN = 'gh-token-456'

    const config = await loadConfig(tmpDir)
    expect(config.ai.apiKey).toBe('test-key-123')
    expect(config.ai.model).toBe('custom-model')
    expect(config.github.token).toBe('gh-token-456')
  })

  it('saveProjectConfig 生成 .repoxrc 文件', () => {
    saveProjectConfig({ ai: { model: 'gpt-4o' } }, tmpDir)
    const content = fs.readFileSync(path.join(tmpDir, '.repoxrc'), 'utf-8')
    const parsed = JSON.parse(content)
    expect(parsed.ai.model).toBe('gpt-4o')
  })

  it('项目配置覆盖默认值', async () => {
    saveProjectConfig({ ai: { model: 'gpt-4o' } }, tmpDir)
    const config = await loadConfig(tmpDir)
    expect(config.ai.model).toBe('gpt-4o')
  })

  it('saveGlobalConfig 写入全局配置', () => {
    saveGlobalConfig({ output: { format: 'json' } } as any)
    const configDir = getGlobalConfigDir()
    const content = fs.readFileSync(path.join(configDir, 'config.json'), 'utf-8')
    const parsed = JSON.parse(content)
    expect(parsed.output.format).toBe('json')
  })

  it('getConfigValue 支持点号路径', () => {
    // 直接用 DEFAULT_CONFIG 而不是 loadConfig，避免环境变量干扰
    expect(getConfigValue(DEFAULT_CONFIG, 'ai.model')).toBe('doubao-1-5-pro-32k-250115')
    expect(getConfigValue(DEFAULT_CONFIG, 'output.format')).toBe('table')
    expect(getConfigValue(DEFAULT_CONFIG, 'nonexistent.key')).toBeUndefined()
  })

  it('getConfigValue 处理顶级字段', () => {
    expect(getConfigValue(DEFAULT_CONFIG, 'plugins')).toEqual([])
  })
})
