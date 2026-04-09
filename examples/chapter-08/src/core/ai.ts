/**
 * 第 8 章：AI 模块（简化版）
 * 完整实现见项目根目录 src/core/ai.ts
 */
import OpenAI from 'openai'
import type { ChatCompletionMessageParam } from 'openai/resources/chat/completions'

// 创建 AI 客户端 — OpenAI SDK 兼容火山引擎
export function createAIClient(apiKey: string, baseUrl: string): OpenAI {
  return new OpenAI({ apiKey, baseURL: baseUrl })
}

// 非流式调用
export async function chat(
  client: OpenAI,
  model: string,
  messages: ChatCompletionMessageParam[],
): Promise<string> {
  const response = await client.chat.completions.create({ model, messages })
  return response.choices[0]?.message?.content ?? ''
}

// 流式调用 — 返回异步迭代器
export async function* chatStream(
  client: OpenAI,
  model: string,
  messages: ChatCompletionMessageParam[],
): AsyncGenerator<string> {
  const stream = await client.chat.completions.create({ model, messages, stream: true })
  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content
    if (content) yield content
  }
}

// 流式输出到终端 — 逐字打印
export async function streamToStdout(
  client: OpenAI,
  model: string,
  messages: ChatCompletionMessageParam[],
): Promise<string> {
  let full = ''
  for await (const chunk of chatStream(client, model, messages)) {
    process.stdout.write(chunk)
    full += chunk
  }
  process.stdout.write('\n')
  return full
}
