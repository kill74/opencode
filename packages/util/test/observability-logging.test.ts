import { expect, test } from "bun:test"
import fs from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import { appendSync } from "../src/observability/logging.js"

test("appends a formatted line synchronously", async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "opencode-logging-"))
  try {
    const target = path.join(dir, "opencode.log")
    appendSync(target, "process exiting", { code: 0, uptimeSeconds: 12, rssBytes: 1234 })
    appendSync(target, "second line")
    const lines = (await fs.readFile(target, "utf8")).trim().split("\n")
    expect(lines).toHaveLength(2)
    expect(lines[0]).toMatch(
      /^timestamp=\S+ level=INFO run=\S+ message="process exiting" code=0 uptimeSeconds=12 rssBytes=1234$/,
    )
    expect(lines[1]).toMatch(/^timestamp=\S+ level=INFO run=\S+ message="second line"$/)
  } finally {
    await fs.rm(dir, { recursive: true, force: true })
  }
})

test("does not throw when the log target is unwritable", async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "opencode-logging-"))
  try {
    expect(() => appendSync(path.join(dir, "missing", "opencode.log"), "dropped")).not.toThrow()
  } finally {
    await fs.rm(dir, { recursive: true, force: true })
  }
})
