---
sessionID: ses_25f9c6066ffewW1VTxmaTlBwqJ
baseMessageCount: 0
updatedAt: 2026-04-18T11:57:53.791Z
---

# 参考 openclaw plugin 增加一个 opencode plugin

## Current spec

创建 packages/opencode-plugin/，一个轻量级 OpenCode 插件。核心内容：1) Skills — 从 OpenClaw 的 6 个 skill 文件（chorus、idea、proposal、develop、quick-dev、review）复制并裁剪，去掉 SSE/session/wake 等平台特定内容，放在 skills/ 下供 OpenCode 自动发现；2) MCP 配置 — 纯文档方式，README 中说明如何在 opencode.json 里手动配置 Chorus MCP 端点（URL + API Key）；3) 插件入口 — 最小化 JS/TS 模块，主要作为 skill 载体；4) 不含 SSE 监听、自动唤醒、slash commands、工具代理。用户手动驱动 agent，MCP 工具由 OpenCode 原生直连 Chorus。

## Q&A history

Q: OpenClaw plugin 有 47 个 MCP tools、SSE 事件监听、agent 自动唤醒、slash commands 和 6 个 skill 文件。OpenCode plugin 需要覆盖哪些能力？
A: 核心功能 — MCP tools 注册 + skills 复用，不做 SSE/自动唤醒（手动驱动）

Q: OpenCode 原生支持 tool() 注册。47 个 Chorus 工具应该如何暴露？
A: MCP 直连 — 在 opencode.json 里配 MCP server 地址，OpenCode 直接连 Chorus MCP 端点

Q: 插件放在哪里？OpenClaw 版在 packages/openclaw-plugin/，chorus-plugin（Claude Code 版）在 public/chorus-plugin/。
A: packages/opencode-plugin/ — 与 openclaw-plugin 平级，作为独立 package

Q: OpenClaw 的 6 个 skill 文件里有 OpenClaw 特定内容（如 session 管理、/hooks/wake 触发逻辑）。如何处理？
A: 直接复制 + 裁剪 — 复制到 opencode-plugin/skills/，删除 SSE/session/wake 相关段落

Q: MCP 连接配置方式：OpenCode 支持在 opencode.json 里直接声明 MCP server。插件需要做什么？
A: 纯文档 — 插件只提供 skills，MCP 配置写在 README 里让用户手动加到 opencode.json
