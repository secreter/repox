import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { execSync } from 'node:child_process'
import { scanProject } from '../../src/core/scanner.js'

describe('Scanner', () => {
  const tmpDir = path.join(os.tmpdir(), `repox-scanner-test-${Date.now()}`)

  beforeEach(() => {
    fs.mkdirSync(tmpDir, { recursive: true })
  })

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  })

  it('扫描包含 package.json 的目录', () => {
    fs.writeFileSync(
      path.join(tmpDir, 'package.json'),
      JSON.stringify({
        name: 'test-project',
        dependencies: { react: '^18.0.0', next: '^14.0.0' },
        devDependencies: { vitest: '^3.0.0', typescript: '^5.0.0' },
      }),
    )
    fs.writeFileSync(path.join(tmpDir, 'tsconfig.json'), '{}')
    fs.writeFileSync(path.join(tmpDir, 'index.ts'), 'console.log("hi")')

    const result = scanProject(tmpDir)

    expect(result.name).toBe(path.basename(tmpDir))
    expect(result.language).toContain('TypeScript')
    expect(result.frameworks).toContain('React')
    expect(result.frameworks).toContain('Next.js')
    expect(result.hasTypeScript).toBe(true)
    expect(result.hasTests).toBe(true)
    expect(result.dependencies).toBe(2)
    expect(result.devDependencies).toBe(2)
  })

  it('扫描空目录不报错', () => {
    const result = scanProject(tmpDir)
    expect(result.name).toBe(path.basename(tmpDir))
    expect(result.language).toEqual(['Unknown'])
    expect(result.dependencies).toBe(0)
  })

  it('检测包管理器', () => {
    fs.writeFileSync(path.join(tmpDir, 'package.json'), '{}')
    fs.writeFileSync(path.join(tmpDir, 'pnpm-lock.yaml'), '')

    const result = scanProject(tmpDir)
    expect(result.packageManager).toBe('pnpm')
  })

  it('检测 CI 配置', () => {
    fs.mkdirSync(path.join(tmpDir, '.github', 'workflows'), { recursive: true })
    const result = scanProject(tmpDir)
    expect(result.hasCi).toBe(true)
  })

  it('统计文件扩展名', () => {
    fs.writeFileSync(path.join(tmpDir, 'a.ts'), '')
    fs.writeFileSync(path.join(tmpDir, 'b.ts'), '')
    fs.writeFileSync(path.join(tmpDir, 'c.js'), '')

    const result = scanProject(tmpDir)
    expect(result.fileStats.totalFiles).toBe(3)
    expect(result.fileStats.byExtension['.ts']).toBe(2)
    expect(result.fileStats.byExtension['.js']).toBe(1)
  })

  it('检测 Git 仓库信息', () => {
    execSync('git init', { cwd: tmpDir })
    execSync('git config user.email "test@test.com"', { cwd: tmpDir })
    execSync('git config user.name "Test"', { cwd: tmpDir })
    fs.writeFileSync(path.join(tmpDir, 'readme.md'), '# Test')
    execSync('git add . && git commit -m "init"', { cwd: tmpDir })

    const result = scanProject(tmpDir)
    expect(result.git).not.toBeNull()
    expect(result.git!.totalCommits).toBe(1)
    expect(result.git!.lastCommit).toBe('init')
    expect(result.git!.isDirty).toBe(false)
  })
})
