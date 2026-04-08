/**
 * 认证模块
 * 支持 GitHub OAuth Device Flow 登录
 * Token 存储在全局配置目录中（加密存储可扩展）
 */
import fs from 'node:fs'
import path from 'node:path'
import { getGlobalConfigDir } from './config.js'
import { NetworkError, UserError } from './error.js'
import { logger } from './logger.js'

interface TokenStore {
  github?: {
    token: string
    username: string
    loginAt: string
  }
  ai?: {
    apiKey: string
    configuredAt: string
  }
}

// Token 存储路径
function getTokenPath(): string {
  return path.join(getGlobalConfigDir(), 'credentials.json')
}

// 读取 token 存储
export function loadTokens(): TokenStore {
  const tokenPath = getTokenPath()
  if (!fs.existsSync(tokenPath)) {
    return {}
  }
  try {
    return JSON.parse(fs.readFileSync(tokenPath, 'utf-8'))
  } catch {
    return {}
  }
}

// 保存 token
export function saveTokens(tokens: TokenStore): void {
  const dir = getGlobalConfigDir()
  fs.mkdirSync(dir, { recursive: true })
  const tokenPath = getTokenPath()
  fs.writeFileSync(tokenPath, JSON.stringify(tokens, null, 2) + '\n', {
    encoding: 'utf-8',
    mode: 0o600, // 仅当前用户可读写
  })
}

// 清除 token
export function clearTokens(scope?: 'github' | 'ai'): void {
  const tokens = loadTokens()
  if (scope) {
    delete tokens[scope]
  } else {
    // 清除全部
    Object.keys(tokens).forEach((key) => delete tokens[key as keyof TokenStore])
  }
  saveTokens(tokens)
}

// 获取 GitHub Token
export function getGitHubToken(): string | undefined {
  // 环境变量优先
  if (process.env.GITHUB_TOKEN) {
    return process.env.GITHUB_TOKEN
  }
  const tokens = loadTokens()
  return tokens.github?.token
}

// 获取 AI API Key
export function getAIApiKey(): string | undefined {
  if (process.env.REPOX_AI_API_KEY) {
    return process.env.REPOX_AI_API_KEY
  }
  const tokens = loadTokens()
  return tokens.ai?.apiKey
}

// 获取当前登录用户信息
export function getWhoami(): { github?: { username: string; loginAt: string } } {
  const tokens = loadTokens()
  return {
    github: tokens.github
      ? { username: tokens.github.username, loginAt: tokens.github.loginAt }
      : undefined,
  }
}

/**
 * GitHub OAuth Device Flow
 * 参考: https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps#device-flow
 */
export interface DeviceCodeResponse {
  device_code: string
  user_code: string
  verification_uri: string
  expires_in: number
  interval: number
}

export interface DeviceFlowCallbacks {
  onUserCode: (response: DeviceCodeResponse) => void
  onPolling: () => void
}

// 发起 Device Flow 请求
export async function requestDeviceCode(clientId: string): Promise<DeviceCodeResponse> {
  const response = await fetch('https://github.com/login/device/code', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      client_id: clientId,
      scope: 'repo read:user',
    }),
  })

  if (!response.ok) {
    throw new NetworkError(
      `GitHub Device Flow 请求失败 (${response.status})`,
      response.status,
      'https://github.com/login/device/code',
    )
  }

  return response.json() as Promise<DeviceCodeResponse>
}

// 轮询 Token
export async function pollForToken(
  clientId: string,
  deviceCode: string,
  interval: number,
  callbacks: DeviceFlowCallbacks,
): Promise<string> {
  const maxAttempts = 60 // 最多轮询 60 次
  for (let i = 0; i < maxAttempts; i++) {
    callbacks.onPolling()
    await sleep(interval * 1000)

    const response = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        client_id: clientId,
        device_code: deviceCode,
        grant_type: 'urn:ietf:params:oauth:grant-type:device_code',
      }),
    })

    const data = (await response.json()) as Record<string, string>

    if (data.access_token) {
      return data.access_token
    }

    if (data.error === 'authorization_pending') {
      continue
    }

    if (data.error === 'slow_down') {
      interval += 5
      continue
    }

    if (data.error === 'expired_token') {
      throw new UserError('授权已过期，请重新执行 repox login')
    }

    if (data.error === 'access_denied') {
      throw new UserError('用户拒绝了授权请求')
    }
  }

  throw new UserError('授权超时，请重新执行 repox login')
}

// 获取 GitHub 用户信息
export async function fetchGitHubUser(token: string): Promise<{ login: string }> {
  const response = await fetch('https://api.github.com/user', {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
    },
  })

  if (!response.ok) {
    throw new NetworkError(
      'GitHub 用户信息获取失败',
      response.status,
      'https://api.github.com/user',
    )
  }

  return response.json() as Promise<{ login: string }>
}

// 保存 GitHub 登录凭证
export function saveGitHubAuth(token: string, username: string): void {
  const tokens = loadTokens()
  tokens.github = {
    token,
    username,
    loginAt: new Date().toISOString(),
  }
  saveTokens(tokens)
  logger.success(`已登录为 ${username}`)
}

// 保存 AI API Key
export function saveAIApiKey(apiKey: string): void {
  const tokens = loadTokens()
  tokens.ai = {
    apiKey,
    configuredAt: new Date().toISOString(),
  }
  saveTokens(tokens)
  logger.success('AI API Key 已保存')
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
