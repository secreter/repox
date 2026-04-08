import { describe, it, expect } from 'vitest'
import { execSync } from 'node:child_process'
import path from 'node:path'

const CLI = `npx tsx ${path.join(__dirname, '../../src/index.ts')}`

function run(args: string): string {
  return execSync(`${CLI} ${args}`, {
    encoding: 'utf-8',
    cwd: path.join(__dirname, '../..'),
    env: { ...process.env, NO_COLOR: '1' },
  })
}

function runSafe(args: string): { stdout: string; exitCode: number } {
  try {
    return { stdout: run(args), exitCode: 0 }
  } catch (error: any) {
    return { stdout: error.stdout || error.stderr || '', exitCode: error.status || 1 }
  }
}

describe('CLI 集成测试', () => {
  it('--version 输出版本号', () => {
    const output = run('--version')
    expect(output.trim()).toBe('0.1.0')
  })

  it('--help 输出帮助信息', () => {
    const output = run('--help')
    expect(output).toContain('AI 驱动的仓库助手')
    expect(output).toContain('repox')
  })

  it('--help 包含所有命令', () => {
    const output = run('--help')
    expect(output).toContain('init')
    expect(output).toContain('scan')
    expect(output).toContain('config')
    expect(output).toContain('login')
    expect(output).toContain('explain')
    expect(output).toContain('commit')
    expect(output).toContain('review')
    expect(output).toContain('changelog')
    expect(output).toContain('deps')
    expect(output).toContain('doctor')
    expect(output).toContain('plugin')
  })

  it('scan 命令可以运行', () => {
    const output = run('scan --format json')
    const parsed = JSON.parse(output)
    expect(parsed.name).toBe('repox')
    expect(parsed.hasTypeScript).toBe(true)
  })

  it('scan 的 JSON 输出包含完整字段', () => {
    const output = run('scan --format json')
    const parsed = JSON.parse(output)
    expect(parsed).toHaveProperty('packageManager')
    expect(parsed).toHaveProperty('language')
    expect(parsed).toHaveProperty('frameworks')
    expect(parsed).toHaveProperty('git')
    expect(parsed).toHaveProperty('fileStats')
  })

  it('config list 命令可以运行', () => {
    const output = run('config list')
    expect(output).toContain('ai.model')
  })

  it('config get 获取配置值', () => {
    const output = run('config get ai.model')
    expect(output.trim()).toBe('doubao-1-5-pro-32k-250115')
  })

  it('config path 输出配置路径', () => {
    const output = run('config path')
    expect(output.trim()).toContain('repox')
    expect(output.trim()).toContain('config.json')
  })

  it('whoami 命令可以运行', () => {
    const output = run('whoami')
    expect(output).toContain('登录状态')
  })

  it('doctor 命令可以运行', () => {
    const output = run('doctor')
    expect(output).toContain('健康检查')
    expect(output).toContain('Node.js')
  })

  it('plugin list 命令可以运行', () => {
    const output = run('plugin list')
    expect(output).toContain('插件')
  })

  it('未知命令返回非零退出码', () => {
    const result = runSafe('nonexistent')
    expect(result.exitCode).not.toBe(0)
  })
})
