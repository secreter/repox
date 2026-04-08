import { describe, it, expect } from 'vitest'
import { parseGitHubRepo } from '../../src/utils/git.js'

describe('parseGitHubRepo', () => {
  it('解析 HTTPS 格式的 remote URL', () => {
    const result = parseGitHubRepo('https://github.com/user/repo.git')
    expect(result).toEqual({ owner: 'user', repo: 'repo' })
  })

  it('解析不带 .git 后缀的 HTTPS URL', () => {
    const result = parseGitHubRepo('https://github.com/user/repo')
    expect(result).toEqual({ owner: 'user', repo: 'repo' })
  })

  it('解析 SSH 格式的 remote URL', () => {
    const result = parseGitHubRepo('git@github.com:user/repo.git')
    expect(result).toEqual({ owner: 'user', repo: 'repo' })
  })

  it('非 GitHub URL 返回 null', () => {
    expect(parseGitHubRepo('https://gitlab.com/user/repo')).toBeNull()
  })

  it('无效 URL 返回 null', () => {
    expect(parseGitHubRepo('not-a-url')).toBeNull()
  })
})
