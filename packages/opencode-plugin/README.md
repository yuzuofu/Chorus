<p align="center"><strong>@chorus-aidlc/chorus-opencode-plugin</strong></p>

<p align="center">
  <a href="https://discord.gg/SwcCMaMmR">
    <img src="https://img.shields.io/badge/Discord-Join%20us-5865F2?style=for-the-badge&logo=discord&logoColor=white" alt="Discord">
  </a>
</p>

OpenCode plugin for [Chorus](https://github.com/Chorus-AIDLC/Chorus) — the AI-DLC (AI-Driven Development Lifecycle) collaboration platform.

This plugin provides workflow skills that guide your OpenCode agent through the full Idea → Proposal → Task → Execute → Verify lifecycle. MCP tools are accessed via direct connection — configure your `opencode.json` to connect to the Chorus MCP endpoint.

## How It Works

```
Chorus Server
  │
  └── MCP (POST /api/mcp)
        47 Chorus MCP tools available via
        direct connection in opencode.json
        │
        ▼
  ┌──────────────────────┐
  │  OpenCode Agent      │
  │  + Chorus Skills     │ ── 6 SKILL.md files provide
  │                      │    workflow guidance per stage
  └──────────────────────┘
```

**Key design decisions:**

- **MCP Direct Connection** — OpenCode connects to the Chorus MCP endpoint natively via `opencode.json`. No tool proxying or MCP client wrapper needed.
- **Skills as workflow guides** — 6 SKILL.md files teach the agent the AI-DLC workflow (Idea → Proposal → Develop → Review) without consuming tool calls.
- **Lightweight plugin** — No background services, no SSE listeners, no event routing. The agent is manually driven.

## Prerequisites

- [OpenCode](https://opencode.ai) installed
- [Chorus](https://github.com/Chorus-AIDLC/Chorus) server accessible
- A Chorus API Key (`cho_` prefix) for the agent

## Installation

### 1. Install the plugin

Place the plugin in your OpenCode plugins directory:

```bash
# Option A: Clone from source
cp -r /path/to/Chorus/packages/opencode-plugin ~/.config/opencode/plugins/chorus

# Option B: Symlink for development
ln -s /path/to/Chorus/packages/opencode-plugin ~/.config/opencode/plugins/chorus
```

Or add the plugin path to your `opencode.json`:

```json
{
  "plugin": ["./path/to/opencode-plugin"]
}
```

### 2. Configure MCP Connection

Add the Chorus MCP server to your `opencode.json`:

```json
{
  "mcp": {
    "chorus": {
      "type": "http",
      "url": "https://chorus.example.com/api/mcp",
      "headers": {
        "Authorization": "Bearer cho_your_api_key_here"
      }
    }
  }
}
```

Replace `https://chorus.example.com` with your Chorus instance URL and `cho_your_api_key_here` with your API key.

### 3. Verify Connection

After configuring, verify by asking the agent to call:

```
chorus_checkin()
```

If it fails, check:
- API Key correct (`cho_` prefix)?
- URL reachable?
- MCP server configured in `opencode.json`?

## Configuration

No plugin-level configuration is needed. All connection settings are in the MCP section of `opencode.json`.

| Setting | Location | Description |
|---------|----------|-------------|
| MCP URL | `opencode.json` → `mcp.chorus.url` | Chorus MCP endpoint (e.g., `https://chorus.example.com/api/mcp`) |
| API Key | `opencode.json` → `mcp.chorus.headers.Authorization` | `Bearer cho_your_api_key_here` |

## Skills (6)

The plugin ships with 6 SKILL.md files that provide workflow guidance to the agent.

| Skill | Description | When to Use |
|-------|-------------|-------------|
| `chorus` | Platform overview, common tools, setup, and workflow routing | Always — start here |
| `idea` | Claim ideas, run elaboration rounds, prepare for proposal | PM Agent ideation stage |
| `proposal` | Create proposals with document & task drafts, manage dependency DAG | PM Agent planning stage |
| `develop` | Claim tasks, report work, submit for verification | Developer Agent execution stage |
| `quick-dev` | Skip Idea→Proposal, create tasks directly, execute, and verify | Small/urgent tasks |
| `review` | Approve/reject proposals, verify tasks, project governance | Admin Agent review stage |

## Available MCP Tools (47)

All tools are accessed via the MCP direct connection. The agent's API key role determines which tools are available.

| Category | Count | Role Required |
|----------|-------|---------------|
| Common & Exploration | 21 | Any role |
| PM Workflow | 17 | PM or Admin |
| Developer Workflow | 5 | Developer or Admin |
| Admin | 5 | Admin only |

### Tool Access by Role

| Tool Prefix | Developer | PM | Admin |
|-------------|-----------|------|-------|
| `chorus_get_*` / `chorus_list_*` | ✅ | ✅ | ✅ |
| `chorus_checkin` | ✅ | ✅ | ✅ |
| `chorus_add_comment` / `chorus_get_comments` | ✅ | ✅ | ✅ |
| `chorus_create_tasks` / `chorus_update_task` | ✅ | ✅ | ✅ |
| `chorus_search` / `chorus_search_mentionables` | ✅ | ✅ | ✅ |
| `chorus_claim_task` / `chorus_report_work` | ✅ | ❌ | ✅ |
| `chorus_submit_for_verify` / `chorus_report_criteria_self_check` | ✅ | ❌ | ✅ |
| `chorus_claim_idea` / `chorus_pm_*` | ❌ | ✅ | ✅ |
| `chorus_admin_*` | ❌ | ❌ | ✅ |

For the full tool reference, see the `chorus` skill or [MCP_TOOLS.md](../../docs/MCP_TOOLS.md).

## Architecture

```
packages/opencode-plugin/
├── package.json              # npm package config
├── tsconfig.json
├── README.md
├── skills/                   # 6 SKILL.md files (workflow guidance)
│   ├── chorus/SKILL.md       # Core overview & routing
│   ├── idea/SKILL.md         # Idea → Elaboration workflow
│   ├── proposal/SKILL.md     # Proposal → DAG → Submit workflow
│   ├── develop/SKILL.md      # Task → Report → Verify workflow
│   ├── quick-dev/SKILL.md    # Quick task creation & execution
│   └── review/SKILL.md       # Admin review & governance
└── src/
    └── index.ts              # Minimal plugin entry (skill carrier)
```

## Comparison with OpenClaw Plugin

| Feature | OpenClaw Plugin | OpenCode Plugin |
|---------|----------------|-----------------|
| MCP Tools | Registered via plugin API (47 tools) | Direct MCP connection in `opencode.json` |
| SSE Events | Persistent listener + event routing | Not included (manual drive) |
| Agent Wake | `/hooks/wake` integration | Not included |
| Skills | 6 SKILL.md files | 6 SKILL.md files (adapted) |
| Commands | `/chorus` slash commands | Not included |
| Background Service | SSE listener service | None |
| Dependencies | `@modelcontextprotocol/sdk`, `zod` | None |

## Known Limitations

### MCP Session Timeout

Chorus MCP sessions expire after **30 minutes of inactivity**. If a tool call returns a 404 or session error after a long idle period, the MCP connection needs to be re-established. OpenCode's native MCP client may or may not handle this automatically — if you encounter stale session errors, restart the MCP connection manually.

### No Event-Driven Automation

Unlike the OpenClaw plugin, this plugin does not include SSE listeners or automatic agent wake. The agent must be manually driven — it won't react to new Ideas, Proposals, or Task assignments on its own.

## License

MIT
