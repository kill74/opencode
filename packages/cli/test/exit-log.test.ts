import { describe, expect, test } from "bun:test"
import fs from "node:fs/promises"
import os from "node:os"
import path from "node:path"

describe("exit log", () => {
  test("records the exit code of a finished process", async () => {
    const root = await fs.mkdtemp(path.join(os.tmpdir(), "opencode-exit-log-"))
    try {
      const result = await cli(["debug", "paths"], {
        XDG_DATA_HOME: path.join(root, "data"),
        XDG_CONFIG_HOME: path.join(root, "config"),
        XDG_CACHE_HOME: path.join(root, "cache"),
        XDG_STATE_HOME: path.join(root, "state"),
      })
      expect(result.exitCode).toBe(0)
      const logDir = path.join(root, "data", "opencode", "log")
      const logs = (await fs.readdir(logDir)).filter((name) => name.endsWith(".log"))
      expect(logs).toHaveLength(1)
      const lines = (await fs.readFile(path.join(logDir, logs[0]!), "utf8")).trim().split("\n")
      expect(lines.at(-1)).toMatch(/message="process exiting" code=0 uptimeSeconds=\d+ rssBytes=\d+$/)
    } finally {
      await fs.rm(root, { recursive: true, force: true })
    }
  })
})

async function cli(args: string[], env?: Record<string, string>) {
  const child = Bun.spawn([process.execPath, "run", path.join(import.meta.dir, "../src/index.ts"), ...args], {
    cwd: path.join(import.meta.dir, ".."),
    env: { ...process.env, ...env },
    stdout: "pipe",
    stderr: "pipe",
  })
  const [stdout, stderr, exitCode] = await Promise.all([
    new Response(child.stdout).text(),
    new Response(child.stderr).text(),
    child.exited,
  ])
  return { stdout, stderr, exitCode }
}
