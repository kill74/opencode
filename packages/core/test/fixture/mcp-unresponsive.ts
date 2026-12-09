// Accepts MCP traffic but never answers a request, so only a startup deadline can end the connect.
process.stdin.on("data", () => {})
// Exit promptly when the transport closes stdin instead of waiting out the close grace.
process.stdin.on("end", () => process.exit(0))
setInterval(() => {}, 60_000)
