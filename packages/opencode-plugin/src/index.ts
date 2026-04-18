/**
 * Chorus OpenCode Plugin
 *
 * A lightweight plugin that provides AI-DLC workflow skills for OpenCode agents.
 * MCP tools are accessed via direct connection configured in opencode.json —
 * this plugin serves as a skill carrier only.
 */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type OpenCodePluginContext = any;

const plugin = async (_ctx: OpenCodePluginContext) => {
  // Skills are auto-discovered from the skills/ directory.
  // MCP connection is configured directly in opencode.json (see README).
  // No event handlers, tools, or shell.env injection needed.
  return {};
};

export default plugin;
