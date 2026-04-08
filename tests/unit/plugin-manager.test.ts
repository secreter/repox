import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { listPlugins } from '../../src/core/plugin-manager.js'

describe('PluginManager', () => {
  const tmpDir = path.join(os.tmpdir(), `repox-plugin-test-${Date.now()}`)
  const originalEnv = { ...process.env }

  beforeEach(() => {
    fs.mkdirSync(tmpDir, { recursive: true })
    process.env.XDG_CONFIG_HOME = path.join(tmpDir, '.config')
  })

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true })
    process.env = { ...originalEnv }
  })

  it('没有插件时返回空数组', () => {
    const plugins = listPlugins()
    expect(plugins).toEqual([])
  })

  it('有 manifest 文件时返回插件列表', () => {
    const pluginDir = path.join(tmpDir, '.config', 'repox', 'plugins')
    fs.mkdirSync(pluginDir, { recursive: true })
    fs.writeFileSync(
      path.join(pluginDir, 'manifest.json'),
      JSON.stringify({ plugins: ['repox-plugin-test'] }),
    )

    // 模拟安装的插件
    const pkgDir = path.join(pluginDir, 'node_modules', 'repox-plugin-test')
    fs.mkdirSync(pkgDir, { recursive: true })
    fs.writeFileSync(
      path.join(pkgDir, 'package.json'),
      JSON.stringify({ name: 'repox-plugin-test', version: '1.0.0', description: '测试插件' }),
    )

    const plugins = listPlugins()
    expect(plugins).toHaveLength(1)
    expect(plugins[0].name).toBe('repox-plugin-test')
    expect(plugins[0].version).toBe('1.0.0')
    expect(plugins[0].description).toBe('测试插件')
  })
})
