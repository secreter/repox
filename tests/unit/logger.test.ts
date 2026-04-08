import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { logger, setLogLevel, getLogLevel } from '../../src/core/logger.js'

describe('Logger', () => {
  let consoleSpy: ReturnType<typeof vi.spyOn>
  let consoleErrorSpy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {})
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    setLogLevel('normal')
  })

  afterEach(() => {
    consoleSpy.mockRestore()
    consoleErrorSpy.mockRestore()
  })

  it('默认日志级别为 normal', () => {
    expect(getLogLevel()).toBe('normal')
  })

  it('可以切换日志级别', () => {
    setLogLevel('debug')
    expect(getLogLevel()).toBe('debug')
    setLogLevel('normal')
    expect(getLogLevel()).toBe('normal')
  })

  it('normal 级别下 info 应该输出', () => {
    logger.info('测试信息')
    expect(consoleSpy).toHaveBeenCalledTimes(1)
  })

  it('normal 级别下 verbose 不应该输出', () => {
    logger.verbose('详细信息')
    expect(consoleSpy).not.toHaveBeenCalled()
  })

  it('verbose 级别下 verbose 应该输出', () => {
    setLogLevel('verbose')
    logger.verbose('详细信息')
    expect(consoleSpy).toHaveBeenCalledTimes(1)
  })

  it('debug 级别下所有日志都应该输出', () => {
    setLogLevel('debug')
    logger.info('信息')
    logger.verbose('详细')
    logger.debug('调试')
    expect(consoleSpy).toHaveBeenCalledTimes(3)
  })

  it('quiet 级别下 info 不应该输出', () => {
    setLogLevel('quiet')
    logger.info('信息')
    expect(consoleSpy).not.toHaveBeenCalled()
  })

  it('error 在任何级别都应该输出', () => {
    setLogLevel('quiet')
    logger.error('错误')
    expect(consoleErrorSpy).toHaveBeenCalledTimes(1)
  })

  it('success 在 normal 级别应该输出', () => {
    logger.success('成功')
    expect(consoleSpy).toHaveBeenCalledTimes(1)
  })

  it('warn 在 normal 级别应该输出到 stderr', () => {
    logger.warn('警告')
    expect(consoleErrorSpy).toHaveBeenCalledTimes(1)
  })

  it('title 应该输出标题和分隔线', () => {
    logger.title('测试标题')
    // 空行 + 标题 + 分隔线 = 3 次调用
    expect(consoleSpy).toHaveBeenCalledTimes(3)
  })

  it('plain 输出无前缀文本', () => {
    logger.plain('纯文本')
    expect(consoleSpy).toHaveBeenCalledWith('纯文本')
  })
})
