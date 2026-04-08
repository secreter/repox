import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { ApiClient } from '../../src/core/api-client.js'

// Mock fetch
const mockFetch = vi.fn()
vi.stubGlobal('fetch', mockFetch)

describe('ApiClient', () => {
  beforeEach(() => {
    mockFetch.mockReset()
  })

  it('发送 GET 请求', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => ({ data: 'test' }),
    })

    const client = new ApiClient('https://api.example.com')
    const response = await client.get('/users')

    expect(response.status).toBe(200)
    expect(response.data).toEqual({ data: 'test' })
    expect(mockFetch).toHaveBeenCalledWith(
      'https://api.example.com/users',
      expect.objectContaining({ method: 'GET' }),
    )
  })

  it('发送 POST 请求带 body', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 201,
      headers: new Headers(),
      json: async () => ({ id: 1 }),
    })

    const client = new ApiClient('https://api.example.com')
    const response = await client.post('/users', { name: 'test' })

    expect(response.status).toBe(201)
    const call = mockFetch.mock.calls[0]
    expect(JSON.parse(call[1].body)).toEqual({ name: 'test' })
  })

  it('非 2xx 响应抛出 NetworkError', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 404,
      statusText: 'Not Found',
      text: async () => 'Not found',
    })

    const client = new ApiClient('https://api.example.com')
    await expect(client.get('/missing')).rejects.toThrow('请求失败')
  })

  it('authMiddleware 注入 Authorization header', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => ({}),
    })

    const client = new ApiClient('https://api.example.com')
    client.use(ApiClient.authMiddleware(() => 'my-token'))

    await client.get('/test')

    const headers = mockFetch.mock.calls[0][1].headers
    expect(headers.Authorization).toBe('Bearer my-token')
  })

  it('完整 URL 不拼接 baseUrl', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => ({}),
    })

    const client = new ApiClient('https://api.example.com')
    await client.get('https://other.com/data')

    expect(mockFetch.mock.calls[0][0]).toBe('https://other.com/data')
  })

  it('去除 baseUrl 末尾斜杠', () => {
    // 通过 mock 验证拼接正确
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => ({}),
    })

    const client = new ApiClient('https://api.example.com/')
    client.get('/test')

    expect(mockFetch.mock.calls[0][0]).toBe('https://api.example.com/test')
  })
})
