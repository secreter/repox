import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { UserError, NetworkError, handleError, ExitCode } from '../../src/core/error.js'

describe('错误类型', () => {
  it('UserError 包含提示信息', () => {
    const err = new UserError('配置缺失', '请运行 repox init')
    expect(err.message).toBe('配置缺失')
    expect(err.hint).toBe('请运行 repox init')
    expect(err.name).toBe('UserError')
  })

  it('NetworkError 包含状态码和 URL', () => {
    const err = new NetworkError('请求失败', 404, 'https://api.example.com')
    expect(err.message).toBe('请求失败')
    expect(err.statusCode).toBe(404)
    expect(err.url).toBe('https://api.example.com')
    expect(err.name).toBe('NetworkError')
  })
})

describe('handleError', () => {
  let mockExit: ReturnType<typeof vi.spyOn>
  let mockConsoleError: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    mockExit = vi.spyOn(process, 'exit').mockImplementation(() => undefined as never)
    mockConsoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    mockExit.mockRestore()
    mockConsoleError.mockRestore()
  })

  it('UserError 以 USAGE_ERROR 退出码退出', () => {
    handleError(new UserError('测试错误'))
    expect(mockExit).toHaveBeenCalledWith(ExitCode.USAGE_ERROR)
  })

  it('UserError 带提示时应打印提示', () => {
    handleError(new UserError('错误', '提示内容'))
    // 错误信息 + 提示信息 = 2 次
    expect(mockConsoleError).toHaveBeenCalledTimes(2)
  })

  it('NetworkError 以 GENERAL_ERROR 退出码退出', () => {
    handleError(new NetworkError('网络错误', 500, 'http://test'))
    expect(mockExit).toHaveBeenCalledWith(ExitCode.GENERAL_ERROR)
  })

  it('普通 Error 以 GENERAL_ERROR 退出码退出', () => {
    handleError(new Error('意外错误'))
    expect(mockExit).toHaveBeenCalledWith(ExitCode.GENERAL_ERROR)
  })

  it('非 Error 对象也能处理', () => {
    handleError('字符串错误')
    expect(mockExit).toHaveBeenCalledWith(ExitCode.GENERAL_ERROR)
  })
})

describe('ExitCode', () => {
  it('定义了标准退出码', () => {
    expect(ExitCode.SUCCESS).toBe(0)
    expect(ExitCode.GENERAL_ERROR).toBe(1)
    expect(ExitCode.USAGE_ERROR).toBe(2)
    expect(ExitCode.INTERRUPTED).toBe(130)
  })
})
