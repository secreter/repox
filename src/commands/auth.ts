/**
 * repox login / logout / whoami — 认证命令
 */
import { Command } from 'commander'
import { select, input, password } from '@inquirer/prompts'
import ora from 'ora'
import chalk from 'chalk'
import open from 'open'
import {
  requestDeviceCode,
  pollForToken,
  fetchGitHubUser,
  saveGitHubAuth,
  saveAIApiKey,
  clearTokens,
  getWhoami,
  getGitHubToken,
  getAIApiKey,
} from '../core/auth.js'
import { logger } from '../core/logger.js'
import { UserError } from '../core/error.js'

// 默认 GitHub OAuth App Client ID（公开的，不是 secret）
const DEFAULT_GITHUB_CLIENT_ID = 'Ov23lihxOMZ3poSnxx5l'

export function registerAuthCommands(program: Command): void {
  // repox login
  program
    .command('login')
    .description('登录认证')
    .option('--github', '仅登录 GitHub')
    .option('--ai', '仅配置 AI API Key')
    .option('--token <token>', '直接提供 GitHub Token（非交互式）')
    .action(async (options) => {
      if (options.token) {
        // 非交互式：直接用 token 登录
        const spinner = ora('验证 Token...').start()
        try {
          const user = await fetchGitHubUser(options.token)
          spinner.stop()
          saveGitHubAuth(options.token, user.login)
        } catch (error) {
          spinner.stop()
          throw new UserError('Token 验证失败，请检查 Token 是否有效')
        }
        return
      }

      // 交互式选择登录方式
      let scope = options.github ? 'github' : options.ai ? 'ai' : undefined
      if (!scope) {
        scope = await select({
          message: '选择登录方式',
          choices: [
            { name: 'GitHub（用于仓库分析、Code Review 等）', value: 'github' },
            { name: 'AI API Key（用于 AI 功能）', value: 'ai' },
          ],
        })
      }

      if (scope === 'github') {
        await loginGitHub()
      } else {
        await loginAI()
      }
    })

  // repox logout
  program
    .command('logout')
    .description('退出登录，清除保存的凭证')
    .option('--github', '仅清除 GitHub 凭证')
    .option('--ai', '仅清除 AI API Key')
    .action((options) => {
      if (options.github) {
        clearTokens('github')
        logger.success('GitHub 凭证已清除')
      } else if (options.ai) {
        clearTokens('ai')
        logger.success('AI API Key 已清除')
      } else {
        clearTokens()
        logger.success('所有凭证已清除')
      }
    })

  // repox whoami
  program
    .command('whoami')
    .description('显示当前登录状态')
    .action(() => {
      const info = getWhoami()
      const hasGitHub = !!getGitHubToken()
      const hasAI = !!getAIApiKey()

      logger.title('登录状态')

      if (info.github) {
        logger.plain(`  GitHub: ${chalk.green(info.github.username)} (登录于 ${info.github.loginAt})`)
      } else if (hasGitHub) {
        logger.plain(`  GitHub: ${chalk.green('已配置')}（通过环境变量）`)
      } else {
        logger.plain(`  GitHub: ${chalk.gray('未登录')}`)
      }

      if (hasAI) {
        logger.plain(`  AI API: ${chalk.green('已配置')}`)
      } else {
        logger.plain(`  AI API: ${chalk.gray('未配置')}`)
      }

      if (!hasGitHub && !hasAI) {
        logger.newline()
        logger.info('运行 repox login 开始登录')
      }
    })
}

async function loginGitHub(): Promise<void> {
  const clientId = process.env.REPOX_GITHUB_CLIENT_ID || DEFAULT_GITHUB_CLIENT_ID

  const spinner = ora('正在请求 GitHub 授权...').start()

  let deviceCode
  try {
    deviceCode = await requestDeviceCode(clientId)
  } catch {
    spinner.stop()
    throw new UserError(
      'GitHub Device Flow 请求失败',
      '请检查网络连接，或使用 repox login --token <token> 直接登录',
    )
  }

  spinner.stop()

  // 显示用户码
  logger.newline()
  logger.plain(chalk.bold('请在浏览器中完成 GitHub 授权:'))
  logger.newline()
  logger.plain(`  1. 打开 ${chalk.cyan(deviceCode.verification_uri)}`)
  logger.plain(`  2. 输入验证码: ${chalk.bold.yellow(deviceCode.user_code)}`)
  logger.newline()

  // 尝试自动打开浏览器
  try {
    await open(deviceCode.verification_uri)
    logger.info('已自动打开浏览器')
  } catch {
    logger.info('请手动在浏览器中打开上述链接')
  }

  // 轮询等待授权
  const pollingSpinner = ora('等待授权完成...').start()

  try {
    const token = await pollForToken(clientId, deviceCode.device_code, deviceCode.interval, {
      onUserCode: () => {},
      onPolling: () => {
        pollingSpinner.text = '等待授权完成...'
      },
    })

    pollingSpinner.text = '正在获取用户信息...'
    const user = await fetchGitHubUser(token)
    pollingSpinner.stop()

    saveGitHubAuth(token, user.login)
  } catch (error) {
    pollingSpinner.stop()
    throw error
  }
}

async function loginAI(): Promise<void> {
  const apiKey = await password({
    message: '输入 AI API Key',
    mask: '*',
    validate: (v) => (v.length > 0 ? true : 'API Key 不能为空'),
  })

  saveAIApiKey(apiKey)
}
