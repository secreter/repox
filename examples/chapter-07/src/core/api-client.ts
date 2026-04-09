/**
 * 第 7 章：中间件模式 HTTP 客户端（简化版）
 * 完整实现见项目根目录 src/core/api-client.ts
 */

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
    this.defaultHeaders = { 'Content-Type': 'application/json', ...defaultHeaders }
  }

  use(middleware: Middleware): this {
    this.middlewares.push(middleware)
    return this
  }

  // 认证中间件：自动注入 Bearer token
  static authMiddleware(getToken: () => string | undefined): Middleware {
    return (url, options, next) => {
      const token = getToken()
      if (token) {
        options.headers = { ...(options.headers as Record<string, string>), Authorization: `Bearer ${token}` }
      }
      return next(url, options)
    }
  }

  // 重试中间件：5xx 时指数退避重试
  static retryMiddleware(maxRetries = 3): Middleware {
    return async (url, options, next) => {
      let lastError: Error | undefined
      for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
          const response = await next(url, options)
          if (response.status >= 500 && attempt < maxRetries) {
            await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)))
            continue
          }
          return response
        } catch (err) {
          lastError = err as Error
          if (attempt < maxRetries) await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)))
        }
      }
      throw lastError ?? new Error('请求失败')
    }
  }

  // 日志中间件
  static loggingMiddleware(): Middleware {
    return async (url, options, next) => {
      const method = (options.method ?? 'GET').toUpperCase()
      console.debug(`→ ${method} ${url}`)
      const start = Date.now()
      const response = await next(url, options)
      console.debug(`← ${response.status} (${Date.now() - start}ms)`)
      return response
    }
  }

  async request<T = unknown>(endpoint: string, method = 'GET', body?: unknown): Promise<T> {
    const url = endpoint.startsWith('http') ? endpoint : `${this.baseUrl}${endpoint}`
    const fetchOptions: RequestInit = {
      method,
      headers: { ...this.defaultHeaders },
      signal: AbortSignal.timeout(30000),
    }
    if (body) fetchOptions.body = JSON.stringify(body)

    // 构建中间件链（洋葱模型）
    const chain = this.middlewares.reduceRight(
      (next: (u: string, o: RequestInit) => Promise<Response>, mw) =>
        (u: string, o: RequestInit) => mw(u, o, next),
      (u: string, o: RequestInit) => fetch(u, o),
    )

    const response = await chain(url, fetchOptions)
    if (!response.ok) throw new Error(`${response.status} ${response.statusText}`)
    return response.json() as Promise<T>
  }
}

// 使用示例
// const github = new ApiClient('https://api.github.com')
//   .use(ApiClient.loggingMiddleware())
//   .use(ApiClient.retryMiddleware(2))
//   .use(ApiClient.authMiddleware(() => process.env.GITHUB_TOKEN))
