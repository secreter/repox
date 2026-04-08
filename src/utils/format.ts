/**
 * 输出格式化工具
 * 支持 table / json / plain 多种格式
 */
import chalk from 'chalk'
import Table from 'cli-table3'

export type OutputFormat = 'table' | 'json' | 'plain'

/**
 * 格式化键值对数据
 */
export function formatKeyValue(
  data: Record<string, unknown>,
  format: OutputFormat = 'table',
): string {
  switch (format) {
    case 'json':
      return JSON.stringify(data, null, 2)

    case 'plain':
      return Object.entries(data)
        .map(([key, value]) => `${key}: ${formatValue(value)}`)
        .join('\n')

    case 'table': {
      const table = new Table({
        style: { head: ['cyan'], border: ['gray'] },
      })
      for (const [key, value] of Object.entries(data)) {
        table.push([chalk.bold(key), formatValue(value)])
      }
      return table.toString()
    }
  }
}

/**
 * 格式化列表数据
 */
export function formatList(
  headers: string[],
  rows: (string | number | boolean)[][],
  format: OutputFormat = 'table',
): string {
  switch (format) {
    case 'json':
      return JSON.stringify(
        rows.map((row) => {
          const obj: Record<string, unknown> = {}
          headers.forEach((h, i) => (obj[h] = row[i]))
          return obj
        }),
        null,
        2,
      )

    case 'plain':
      return rows.map((row) => row.join('\t')).join('\n')

    case 'table': {
      const table = new Table({
        head: headers.map((h) => chalk.cyan(h)),
        style: { border: ['gray'] },
      })
      rows.forEach((row) => table.push(row.map(String)))
      return table.toString()
    }
  }
}

/**
 * 格式化树形结构
 */
export function formatTree(
  node: TreeNode,
  prefix = '',
  isLast = true,
): string {
  const connector = isLast ? '└── ' : '├── '
  const extension = isLast ? '    ' : '│   '
  let result = prefix + connector + node.label + '\n'

  if (node.children) {
    node.children.forEach((child, index) => {
      const childIsLast = index === node.children!.length - 1
      result += formatTree(child, prefix + extension, childIsLast)
    })
  }

  return result
}

export interface TreeNode {
  label: string
  children?: TreeNode[]
}

/**
 * 将扩展名统计转为树形结构
 */
export function extensionStatsToTree(stats: Record<string, number>): TreeNode {
  const sorted = Object.entries(stats).sort((a, b) => b[1] - a[1])
  return {
    label: chalk.bold('文件类型分布'),
    children: sorted.slice(0, 15).map(([ext, count]) => ({
      label: `${ext} ${chalk.gray(`(${count} 个文件)`)}`,
    })),
  }
}

/**
 * 格式化值（处理布尔值、数组等）
 */
function formatValue(value: unknown): string {
  if (value === true) return chalk.green('✔')
  if (value === false) return chalk.red('✖')
  if (Array.isArray(value)) {
    return value.length > 0 ? value.join(', ') : chalk.gray('(无)')
  }
  if (value === null || value === undefined) return chalk.gray('(未设置)')
  return String(value)
}

/**
 * 截断长字符串
 */
export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str
  return str.slice(0, maxLength - 3) + '...'
}
