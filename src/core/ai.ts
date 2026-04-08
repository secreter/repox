/**
 * AI 模块
 * 基于 OpenAI SDK 兼容接口，接入火山引擎豆包模型
 * 支持普通调用和 Streaming 流式输出
 */
import OpenAI from 'openai'
import type { ChatCompletionMessageParam } from 'openai/resources/chat/completions'
import { UserError } from './error.js'
import { logger } from './logger.js'
import type { RepoxConfig } from './config.js'

export interface AIOptions {
  apiKey: string
  baseUrl?: string
  model?: string
}

export function createAIClient(config: RepoxConfig): OpenAI {
  const apiKey = config.ai.apiKey
  if (!apiKey) {
    throw new UserError(
      'AI API Key 未配置',
      '请执行 repox config set ai.apiKey <your-key> 或设置环境变量 REPOX_AI_API_KEY',
    )
  }

  return new OpenAI({
    apiKey,
    baseURL: config.ai.baseUrl,
  })
}

/**
 * 发送聊天请求（非流式）
 */
export async function chat(
  client: OpenAI,
  model: string,
  messages: ChatCompletionMessageParam[],
): Promise<string> {
  logger.debug(`AI 请求: model=${model}, messages=${messages.length} 条`)
  const response = await client.chat.completions.create({
    model,
    messages,
  })

  const content = response.choices[0]?.message?.content
  if (!content) {
    throw new UserError('AI 返回了空内容')
  }

  logger.debug(`AI 响应: ${content.length} 字符`)
  return content
}

/**
 * 发送聊天请求（流式）
 * 返回一个异步迭代器，调用方可逐 chunk 处理
 */
export async function* chatStream(
  client: OpenAI,
  model: string,
  messages: ChatCompletionMessageParam[],
): AsyncGenerator<string, void, unknown> {
  logger.debug(`AI 流式请求: model=${model}, messages=${messages.length} 条`)

  const stream = await client.chat.completions.create({
    model,
    messages,
    stream: true,
  })

  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content
    if (content) {
      yield content
    }
  }
}

/**
 * 将流式输出打印到终端（逐字效果）
 */
export async function streamToStdout(
  client: OpenAI,
  model: string,
  messages: ChatCompletionMessageParam[],
): Promise<string> {
  let fullContent = ''
  for await (const chunk of chatStream(client, model, messages)) {
    process.stdout.write(chunk)
    fullContent += chunk
  }
  process.stdout.write('\n')
  return fullContent
}
