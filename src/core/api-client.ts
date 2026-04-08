/**
 * HTTP 请求客户端
 * 支持中间件链：自动注入认证、统一错误处理、重试、日志
 */
import { NetworkError } from './error.js'
import { logger } from './logger.js'

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  headers?: Record<string, string>
  body?: unknown
  timeout?: number
  retries?: number
}

export interface ApiResponse<T = unknown> {
  status: number
  headers: Headers
  data: T
}

type Middleware = (
  url: string,
  options: RequestInit,
  next: (url: string, options: RequestInit) => Promise<Response>,
) => Promise<Response>

export class ApiClient {
  private baseUrl: string
  private defaultHeaders: Record<string, string>
  private middlewares: Middleware[] = []

  constructor(baseUrl: string, defaultHeaders: Record<string, string> = {}) {
    this.baseUrl = baseUrl.replace(/\/$/, '')
    this.defaultHeaders = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...defaultHeaders,
    }
  }

  // 添加中间件
  use(middleware: Middleware): this {
    this.middlewares.push(middleware)
    return this
  }

  // 认证中间件
  static authMiddleware(getToken: () => string | undefined): Middleware {
    return (url, options, next) => {
      const token = getToken()
      if (token) {
        options.headers = {
          ...(options.headers as Record<string, string>),
          Authorization: `Bearer ${token}`,
        }
      }
      return next(url, options)
    }
  }

  // 重试中间件
  static retryMiddleware(maxRetries = 3): Middleware {
    return async (url, options, next) => {
      let lastError: Error | undefined
      for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
          const response = await next(url, options)
          // 5xx 才重试
          if (response.status >= 500 && attempt < maxRetries) {
            logger.debug(`请求失败 (${response.status})，第 ${attempt + 1} 次重试...`)
            await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)))
            continue
          }
          return response
        } catch (err) {
          lastError = err as Error
          if (attempt < maxRetries) {
            logger.debug(`请求异常，第 ${attempt + 1} 次重试...`)
            await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)))
          }
        }
      }
      throw lastError ?? new Error('请求失败')
    }
  }

  // 日志中间件
  static loggingMiddleware(): Middleware {
    return async (url, options, next) => {
      const method = (options.method ?? 'GET').toUpperCase()
      logger.debug(`→ ${method} ${url}`)
      const start = Date.now()
      const response = await next(url, options)
      const duration = Date.now() - start
      logger.debug(`← ${response.status} (${duration}ms)`)
      return response
    }
  }

  async request<T = unknown>(
    endpoint: string,
    options: RequestOptions = {},
  ): Promise<ApiResponse<T>> {
    const url = endpoint.startsWith('http') ? endpoint : `${this.baseUrl}${endpoint}`
    const { method = 'GET', headers = {}, body, timeout = 30000 } = options

    const fetchOptions: RequestInit = {
      method,
      headers: { ...this.defaultHeaders, ...headers },
      signal: AbortSignal.timeout(timeout),
    }

    if (body !== undefined) {
      fetchOptions.body = JSON.stringify(body)
    }

    // 构建中间件链
    const chain = this.middlewares.reduceRight(
      (next: (u: string, o: RequestInit) => Promise<Response>, middleware) => {
        return (u: string, o: RequestInit) => middleware(u, o, next)
      },
      (u: string, o: RequestInit) => fetch(u, o),
    )

    try {
      const response = await chain(url, fetchOptions)

      if (!response.ok) {
        const errorBody = await response.text().catch(() => '')
        throw new NetworkError(
          `请求失败: ${response.status} ${response.statusText}${errorBody ? ` - ${errorBody}` : ''}`,
          response.status,
          url,
        )
      }

      const data = (await response.json()) as T
      return {
        status: response.status,
        headers: response.headers,
        data,
      }
    } catch (error) {
      if (error instanceof NetworkError) throw error
      if (error instanceof DOMException && error.name === 'AbortError') {
        throw new NetworkError(`请求超时 (${timeout}ms)`, undefined, url)
      }
      throw new NetworkError(
        `网络错误: ${error instanceof Error ? error.message : '未知错误'}`,
        undefined,
        url,
      )
    }
  }

  async get<T = unknown>(endpoint: string, options?: Omit<RequestOptions, 'method'>): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...options, method: 'GET' })
  }

  async post<T = unknown>(endpoint: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...options, method: 'POST', body })
  }
}

/**
 * 创建 GitHub API 客户端
 */
export function createGitHubClient(token?: string): ApiClient {
  const client = new ApiClient('https://api.github.com', {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  })

  client
    .use(ApiClient.loggingMiddleware())
    .use(ApiClient.retryMiddleware(2))

  if (token) {
    client.use(ApiClient.authMiddleware(() => token))
  }

  return client
}
