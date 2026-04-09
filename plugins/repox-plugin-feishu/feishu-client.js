/**
 * 构建飞书卡片消息体
 * @param {string} title   卡片标题
 * @param {string} content Markdown 格式的正文
 * @returns {object}
 */
function buildCard(title, content) {
  return {
    msg_type: 'interactive',
    card: {
      header: {
        title: { tag: 'plain_text', content: title },
        template: 'blue',
      },
      elements: [
        {
          tag: 'markdown',
          content,
        },
      ],
    },
  };
}

/**
 * 构建飞书纯文本消息体
 * @param {string} text
 * @returns {object}
 */
function buildText(text) {
  return {
    msg_type: 'text',
    content: { text },
  };
}

/**
 * 向飞书 Webhook 发送 JSON 请求
 * @param {string} webhookUrl
 * @param {object} body
 */
async function post(webhookUrl, body) {
  const res = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`飞书 Webhook 请求失败 (${res.status}): ${detail}`);
  }

  const json = await res.json().catch(() => ({}));
  if (json.code !== undefined && json.code !== 0) {
    throw new Error(`飞书返回错误: ${json.msg || JSON.stringify(json)}`);
  }
  return json;
}

/**
 * 发送卡片消息到飞书群
 * @param {string} webhookUrl  飞书 Webhook 地址
 * @param {string} title       卡片标题
 * @param {string} content     Markdown 正文
 */
export async function sendCard(webhookUrl, title, content) {
  return post(webhookUrl, buildCard(title, content));
}

/**
 * 发送纯文本消息到飞书群
 * @param {string} webhookUrl  飞书 Webhook 地址
 * @param {string} text        纯文本内容
 */
export async function sendText(webhookUrl, text) {
  return post(webhookUrl, buildText(text));
}
