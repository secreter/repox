import { getWebhookUrl, setWebhookUrl } from './config.js';
import { sendCard, sendText } from './feishu-client.js';

/**
 * repox-plugin-feishu
 *
 * 将 repox 的 Code Review / Changelog 结果自动发送到飞书群。
 * 实现 RepoxPlugin 接口，可被 repox 插件系统自动加载。
 */
const plugin = {
  /* ---- 插件元信息 ---- */
  name: 'repox-plugin-feishu',
  version: '1.0.0',
  description: '将 repox 结果发送到飞书群',

  /* ---- 注册子命令 ---- */

  /**
   * 在 commander program 上注册 `feishu` 子命令组
   * @param {import('commander').Command} program
   */
  registerCommands(program) {
    const feishu = program
      .command('feishu')
      .description('飞书通知相关命令');

    // repox feishu config <webhook-url>
    feishu
      .command('config <webhook-url>')
      .description('配置飞书 Webhook URL')
      .action((webhookUrl) => {
        setWebhookUrl(webhookUrl);
        console.log('✔ 飞书 Webhook URL 已保存');
      });

    // repox feishu test
    feishu
      .command('test')
      .description('发送一条测试消息到飞书群')
      .action(async () => {
        const url = getWebhookUrl();
        if (!url) {
          console.error('尚未配置 Webhook URL，请先运行: repox feishu config <url>');
          process.exitCode = 1;
          return;
        }
        try {
          await sendCard(url, 'repox 测试', '这是一条来自 **repox-plugin-feishu** 的测试消息。');
          console.log('✔ 测试消息已发送');
        } catch (err) {
          console.error('发送失败:', err.message);
          process.exitCode = 1;
        }
      });

    // repox feishu send <message>
    feishu
      .command('send <message>')
      .description('发送自定义消息到飞书群')
      .action(async (message) => {
        const url = getWebhookUrl();
        if (!url) {
          console.error('尚未配置 Webhook URL，请先运行: repox feishu config <url>');
          process.exitCode = 1;
          return;
        }
        try {
          await sendText(url, message);
          console.log('✔ 消息已发送');
        } catch (err) {
          console.error('发送失败:', err.message);
          process.exitCode = 1;
        }
      });
  },

  /* ---- 生命周期钩子 ---- */

  hooks: {
    /**
     * 在指定命令执行完成后自动触发飞书通知
     * @param {string} commandName  刚执行完的命令名
     * @param {{ output?: string }} context 命令执行上下文
     */
    async afterCommand(commandName, context = {}) {
      // 仅在 review / changelog 命令后触发
      if (!['review', 'changelog'].includes(commandName)) {
        return;
      }

      const url = getWebhookUrl();
      if (!url) {
        // 未配置 webhook，静默跳过
        return;
      }

      const title =
        commandName === 'review'
          ? 'repox Code Review 结果'
          : 'repox Changelog 生成结果';

      const content = context.output || '（无输出）';

      try {
        await sendCard(url, title, content);
      } catch (err) {
        // 钩子中的错误不应中断主流程，仅打印警告
        console.warn(`[repox-plugin-feishu] 飞书通知发送失败: ${err.message}`);
      }
    },
  },
};

export default plugin;
