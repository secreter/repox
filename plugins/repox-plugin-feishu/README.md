# repox-plugin-feishu

将 repox 的 Code Review 和 Changelog 结果自动发送到飞书群。

## 安装

```bash
# 在 repox 项目根目录下
npm install ./plugins/repox-plugin-feishu
```

或者在 repox 配置文件中直接引用本地路径：

```json
{
  "plugins": ["./plugins/repox-plugin-feishu"]
}
```

## 配置 Webhook URL

```bash
repox feishu config https://open.feishu.cn/open-apis/bot/v2/hook/xxxxxxxx
```

配置会保存到 `~/.config/repox/feishu.json`。

## 使用方式

### 发送测试消息

```bash
repox feishu test
```

### 发送自定义消息

```bash
repox feishu send "部署完成，版本 v1.2.0"
```

### 自动通知

配置 Webhook 后，执行 `repox review` 或 `repox changelog` 命令时，插件会自动将结果以卡片消息发送到飞书群，无需额外操作。

## 飞书 Webhook 获取方式

1. 打开飞书，进入目标群聊
2. 点击群设置（右上角「...」）
3. 选择「群机器人」->「添加机器人」
4. 选择「自定义机器人」
5. 填写机器人名称和描述，点击「添加」
6. 复制生成的 Webhook 地址

> Webhook 地址格式：`https://open.feishu.cn/open-apis/bot/v2/hook/xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`

## 消息格式

插件使用飞书的 **交互式卡片消息（Interactive Card）**，支持 Markdown 格式的正文内容，在群聊中有良好的展示效果。
