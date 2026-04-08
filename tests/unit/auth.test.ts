import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {
  loadTokens,
  saveTokens,
  clearTokens,
  getGitHubToken,
  getAIApiKey,
  getWhoami,
  saveGitHubAuth,
  saveAIApiKey,
} from '../../src/core/auth.js'

describe('Auth', () => {
  const tmpDir = path.join(os.tmpdir(), `repox-auth-test-${Date.now()}`)
  const originalEnv = { ...process.env }

  beforeEach(() => {
    fs.mkdirSync(tmpDir, { recursive: true })
    process.env.XDG_CONFIG_HOME = path.join(tmpDir, '.config')
    delete process.env.GITHUB_TOKEN
    delete process.env.REPOX_AI_API_KEY
  })

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true })
    process.env = { ...originalEnv }
  })

  it('没有凭证文件时返回空对象', () => {
    expect(loadTokens()).toEqual({})
  })

  it('保存和读取 Token', () => {
    saveTokens({
      github: { token: 'gh-123', username: 'testuser', loginAt: '2025-01-01' },
    })
    const tokens = loadTokens()
    expect(tokens.github?.token).toBe('gh-123')
    expect(tokens.github?.username).toBe('testuser')
  })

  it('clearTokens 清除指定凭证', () => {
    saveTokens({
      github: { token: 'gh-123', username: 'testuser', loginAt: '2025-01-01' },
      ai: { apiKey: 'ai-456', configuredAt: '2025-01-01' },
    })
    clearTokens('github')
    const tokens = loadTokens()
    expect(tokens.github).toBeUndefined()
    expect(tokens.ai?.apiKey).toBe('ai-456')
  })

  it('clearTokens 无参数时清除全部', () => {
    saveTokens({
      github: { token: 'gh-123', username: 'testuser', loginAt: '2025-01-01' },
      ai: { apiKey: 'ai-456', configuredAt: '2025-01-01' },
    })
    clearTokens()
    const tokens = loadTokens()
    expect(tokens.github).toBeUndefined()
    expect(tokens.ai).toBeUndefined()
  })

  it('环境变量优先于存储的 Token', () => {
    saveTokens({
      github: { token: 'stored-token', username: 'user', loginAt: '2025-01-01' },
    })
    process.env.GITHUB_TOKEN = 'env-token'
    expect(getGitHubToken()).toBe('env-token')
  })

  it('getAIApiKey 从环境变量读取', () => {
    process.env.REPOX_AI_API_KEY = 'env-ai-key'
    expect(getAIApiKey()).toBe('env-ai-key')
  })

  it('getWhoami 返回用户信息', () => {
    saveGitHubAuth('token-123', 'octocat')
    const info = getWhoami()
    expect(info.github?.username).toBe('octocat')
  })

  it('saveAIApiKey 保存 API Key', () => {
    saveAIApiKey('my-api-key')
    expect(getAIApiKey()).toBe('my-api-key')
  })

  it('凭证文件权限为 0600', () => {
    saveTokens({ ai: { apiKey: 'secret', configuredAt: '2025-01-01' } })
    const credPath = path.join(tmpDir, '.config', 'repox', 'credentials.json')
    const stat = fs.statSync(credPath)
    // 0o600 = 384
    expect(stat.mode & 0o777).toBe(0o600)
  })
})
