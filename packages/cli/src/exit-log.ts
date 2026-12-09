export * as ExitLog from "./exit-log"

import { appendSync, file } from "@opencode/util/observability/logging"
import { OPENCODE_CHANNEL } from "./version"

/**
 * Records how this process ends in the shared log file, so an exit that skipped the signal
 * handler is still attributable. A hard kill (SIGKILL) cannot be observed from inside the
 * process, so those exits stay silent.
 */
export function install() {
  const target = file(OPENCODE_CHANNEL === "local", OPENCODE_CHANNEL)
  process.once("exit", (code) => {
    appendSync(target, "process exiting", {
      code,
      uptimeSeconds: Math.round(process.uptime()),
      rssBytes: process.memoryUsage().rss,
    })
  })
}
