import { describe, it, expect } from 'vitest'
import { formatKeyValue, formatList, formatTree, truncate } from '../../src/utils/format.js'

describe('formatKeyValue', () => {
  const data = { name: 'repox', version: '0.1.0', active: true }

  it('json 格式返回有效 JSON', () => {
    const result = formatKeyValue(data, 'json')
    const parsed = JSON.parse(result)
    expect(parsed.name).toBe('repox')
    expect(parsed.active).toBe(true)
  })

  it('plain 格式返回键值对文本', () => {
    const result = formatKeyValue(data, 'plain')
    expect(result).toContain('name:')
    expect(result).toContain('repox')
  })

  it('table 格式返回包含边框的表格', () => {
    const result = formatKeyValue(data, 'table')
    expect(result).toContain('repox')
    // cli-table3 输出包含 │ 或 |
    expect(result).toMatch(/[│|]/)
  })
})

describe('formatList', () => {
  const headers = ['名称', '版本']
  const rows = [
    ['chalk', '5.0.0'],
    ['commander', '13.0.0'],
  ]

  it('json 格式返回对象数组', () => {
    const result = formatList(headers, rows, 'json')
    const parsed = JSON.parse(result)
    expect(parsed).toHaveLength(2)
    expect(parsed[0]['名称']).toBe('chalk')
  })

  it('plain 格式用 tab 分隔', () => {
    const result = formatList(headers, rows, 'plain')
    expect(result).toContain('chalk\t5.0.0')
  })

  it('table 格式包含所有数据', () => {
    const result = formatList(headers, rows, 'table')
    expect(result).toContain('chalk')
    expect(result).toContain('commander')
  })
})

describe('formatTree', () => {
  it('渲染简单的树结构', () => {
    const tree = {
      label: '根节点',
      children: [
        { label: '子节点1' },
        { label: '子节点2' },
      ],
    }
    const result = formatTree(tree)
    expect(result).toContain('根节点')
    expect(result).toContain('子节点1')
    expect(result).toContain('子节点2')
    expect(result).toContain('├── ')
    expect(result).toContain('└── ')
  })

  it('渲染嵌套树结构', () => {
    const tree = {
      label: '根',
      children: [
        {
          label: '父',
          children: [{ label: '子' }],
        },
      ],
    }
    const result = formatTree(tree)
    expect(result).toContain('子')
  })
})

describe('truncate', () => {
  it('短字符串不截断', () => {
    expect(truncate('hello', 10)).toBe('hello')
  })

  it('长字符串截断并加省略号', () => {
    expect(truncate('hello world', 8)).toBe('hello...')
  })

  it('刚好等于最大长度时不截断', () => {
    expect(truncate('hello', 5)).toBe('hello')
  })
})
