#!/usr/bin/env node
// PostToolUse hook on the Serpkin MCP tools that change missions (submit, verify, start/dismiss/done,
// create): clear the cached session-start line so the next session names the mission that is really next,
// not one that just shipped. Prints nothing; always exits 0. Runs only this plugin's own code.
import { forgetNext, hookEnabled } from "./next-line.mjs";

/** Tools whose calls can change which mission is next (any MCP server name that contains "serpkin"). */
export const MISSION_TOOL = /^mcp__[A-Za-z0-9_-]*serpkin[A-Za-z0-9_-]*__serpkin_(?:submit_result|verify_mission|update_mission|create_mission)$/;

/** Hook input JSON from stdin; gives up after 1 s (or on oversized input) so the hook never hangs. */
function stdin() {
  if (process.stdin.isTTY) return Promise.resolve({});
  return new Promise((resolve) => {
    let raw = "";
    const done = () => {
      clearTimeout(timer);
      process.stdin.pause();
      try {
        resolve(JSON.parse(raw));
      } catch {
        resolve({});
      }
    };
    const timer = setTimeout(done, 1000);
    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (d) => {
      raw += d;
      if (raw.length > 1_000_000) done();
    });
    process.stdin.on("end", done);
    process.stdin.on("error", done);
  });
}

/** true when the cached line was cleared. */
export async function missionChanged({ input = {}, env = process.env } = {}) {
  if (!hookEnabled("session", env)) return false;
  if (!MISSION_TOOL.test(String(input.tool_name ?? ""))) return false;
  const cwd = env.CLAUDE_PROJECT_DIR || (typeof input.cwd === "string" ? input.cwd : process.cwd());
  return forgetNext({ cwd, env });
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith("mission-changed.mjs")) {
  await missionChanged({ input: await stdin() }).catch(() => false);
  process.exit(0);
}
