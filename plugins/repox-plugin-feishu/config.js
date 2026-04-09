import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';

const CONFIG_DIR = join(homedir(), '.config', 'repox');
const CONFIG_FILE = join(CONFIG_DIR, 'feishu.json');

/**
 * 读取配置文件，返回完整配置对象
 */
function readConfig() {
  try {
    const raw = readFileSync(CONFIG_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

/**
 * 写入配置文件
 */
function writeConfig(config) {
  mkdirSync(CONFIG_DIR, { recursive: true });
  writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2) + '\n', 'utf-8');
}

/**
 * 获取已保存的飞书 Webhook URL
 * @returns {string | undefined}
 */
export function getWebhookUrl() {
  const config = readConfig();
  return config.webhookUrl;
}

/**
 * 保存飞书 Webhook URL
 * @param {string} url
 */
export function setWebhookUrl(url) {
  const config = readConfig();
  config.webhookUrl = url;
  writeConfig(config);
}
