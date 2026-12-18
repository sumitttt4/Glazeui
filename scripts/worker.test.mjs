// The Worker: the MCP server answers over the registry in public/r (built by `npm run docs`),
// and the waitlist stores an address only when a namespace is bound.
import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { test } from "node:test"
import { fileURLToPath } from "node:url"

import worker, { handleWaitlist } from "../worker/index.js"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const built = existsSync(join(root, "public/r/index.json"))

/** The assets binding, served from public/: unknown paths fall back to HTML, as on the site. */
const ASSETS = {
  async fetch(request) {
    const path = join(root, "public", decodeURIComponent(new URL(request.url).pathname))
    if (existsSync(path) && path.endsWith(".json")) return new Response(readFileSync(path), { headers: { "content-type": "application/json" } })
    return new Response("<!doctype html>", { headers: { "content-type": "text/html" } })
  },
}

const rpc = async (body) => {
  const res = await worker.fetch(new Request("https://glazeui.xyz/api/mcp", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }), { ASSETS })
  return { status: res.status, body: res.status === 202 ? null : await res.json() }
}
const call = async (name, args) => (await rpc({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } })).body.result

test("initialize names the server and agrees a protocol version", async () => {
  const { body } = await rpc({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "t", version: "1" } } })
  assert.equal(body.result.protocolVersion, "2025-03-26")
  assert.equal(body.result.serverInfo.name, "glaze")
  assert.ok(body.result.capabilities.tools)
  const later = await rpc({ jsonrpc: "2.0", id: 2, method: "initialize", params: { protocolVersion: "1999-01-01" } })
  assert.equal(later.body.result.protocolVersion, "2025-06-18")
})

test("notifications get 202 and no body; unknown methods an error", async () => {
  assert.equal((await rpc({ jsonrpc: "2.0", method: "notifications/initialized" })).status, 202)
  assert.equal((await rpc({ jsonrpc: "2.0", id: 3, method: "nope" })).body.error.code, -32601)
  const res = await worker.fetch(new Request("https://glazeui.xyz/api/mcp", { method: "POST", body: "{" }), { ASSETS })
  assert.equal(res.status, 400)
  assert.equal((await worker.fetch(new Request("https://glazeui.xyz/api/mcp"), { ASSETS })).status, 405)
})

test("tools/list has the four tools, each with a schema", async () => {
  const { body } = await rpc({ jsonrpc: "2.0", id: 4, method: "tools/list" })
  assert.deepEqual(body.result.tools.map((t) => t.name).sort(), ["get_component", "get_install_command", "get_setup_guide", "search_components"])
  for (const t of body.result.tools) assert.equal(t.inputSchema.type, "object")
})

test("the setup guide names the theme and the finishes", async () => {
  const text = (await call("get_setup_guide", {})).content[0].text
  assert.match(text, /r\/glaze\.json/)
  assert.match(text, /data-material="aurora"/)
})

test("search, source and install read the built registry", { skip: !built && "run npm run docs first" }, async () => {
  const found = JSON.parse((await call("search_components", { query: "chat window" })).content[0].text)
  assert.equal(found.results[0].name, "chat-window")
  const blocks = JSON.parse((await call("search_components", { kind: "block", limit: 200 })).content[0].text)
  assert.ok(blocks.results.length > 0 && blocks.results.every((r) => r.kind === "block"))

  const item = JSON.parse((await call("get_component", { name: "button" })).content[0].text)
  assert.equal(item.name, "button")
  assert.ok(item.files[0].content.length > 100)

  const missing = await call("get_component", { name: "chat-windw" })
  assert.equal(missing.isError, true)
  assert.match(missing.content[0].text, /chat-window/)

  const cmd = (await call("get_install_command", { names: ["chat-window", "model-picker"], manager: "pnpm" })).content[0].text
  assert.match(cmd, /^pnpm dlx shadcn@latest add https:\/\/glazeui\.xyz\/r\/chat-window\.json https:\/\/glazeui\.xyz\/r\/model-picker\.json/)
  assert.equal((await call("get_install_command", { names: ["not-a-thing"] })).isError, true)
})

test("batches answer every request that has an id", async () => {
  const { body } = await rpc([{ jsonrpc: "2.0", id: 1, method: "ping" }, { jsonrpc: "2.0", method: "notifications/initialized" }, { jsonrpc: "2.0", id: 2, method: "ping" }])
  assert.deepEqual(body.map((m) => m.id), [1, 2])
})

test("waitlist: 503 unbound, validates, stores once", async () => {
  const post = (body, env) => handleWaitlist(new Request("https://glazeui.xyz/api/waitlist", { method: "POST", body: JSON.stringify(body) }), env)
  assert.equal((await post({ email: "a@b.co" }, {})).status, 503)
  const store = new Map()
  const WAITLIST = { get: async (k) => store.get(k) ?? null, put: async (k, v) => void store.set(k, v) }
  assert.equal((await post({ email: "nope" }, { WAITLIST })).status, 400)
  assert.equal((await post({ email: "Dev@Example.com" }, { WAITLIST })).status, 200)
  assert.equal((await post({ email: "dev@example.com" }, { WAITLIST })).status, 200)
  assert.equal(store.size, 1)
  assert.equal(JSON.parse(store.get("email:dev@example.com")).email, "dev@example.com")
})
