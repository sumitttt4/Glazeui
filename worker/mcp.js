/**
 * Glaze's MCP server: https://glazeui.xyz/api/mcp
 *
 *   claude mcp add --transport http glaze https://glazeui.xyz/api/mcp
 *
 * Streamable HTTP, stateless: each POST carries one JSON-RPC message (or a batch) and gets its
 * answer back as JSON. No sessions and no server-sent events, so it runs in a Worker with nothing
 * to keep. Everything it knows comes from the registry the site already serves: /r/index.json
 * (written by scripts/build-registry.mjs) and /r/<name>.json (written by `shadcn build`).
 */

export const SERVER = { name: "glaze", title: "Glaze UI", version: "0.2.0" }
const PROTOCOLS = ["2025-06-18", "2025-03-26", "2024-11-05"]

const SETUP = (origin) => `# Set up Glaze (once per project)

Needs React 19, Tailwind CSS 4 and a components.json (run \`npx shadcn@latest init\` if it is missing).

1. Theme and the four finishes:
   npx shadcn@latest add ${origin}/r/glaze.json
   It installs its two fonts (Manrope, Geist Mono) as well.
2. The main stylesheet starts with these lines (in src/app/globals.css, Next.js, the last two start with ../):
   @import "tailwindcss";
   @import "tw-animate-css";
   @import "shadcn/tailwind.css";
   @import "@fontsource-variable/manrope";
   @import "@fontsource-variable/geist-mono";
   @import "./glaze.css";
   @import "./materials.css";
   Then take out the @theme, :root and .dark blocks that shadcn wrote below them: they come later, so they win over
   Glaze's colours and font. Leave them in only to keep the project's own colours and font.
3. Pick a finish with one attribute, on <html> or on any element:
   data-material="solid"   Normal: opaque, colour-led
   data-material="glass"   Glass: thick, smoky glass
   data-material="frost"   Frost: clear glass over vivid light
   data-material="aurora"  Aurora: frost over light that moves
   Glass finishes need light behind them: the page draws its own, or add class "mat-stage" to a box.

Then add components by name: npx shadcn@latest add ${origin}/r/<name>.json
Or, with "registries": { "@glaze": "${origin}/r/{name}.json" } in components.json: npx shadcn@latest add @glaze/<name>
Import from "@/components/ui/<name>". Each item brings its own dependencies, other Glaze items included.
Do not invent component names: search first, then install what exists.`

const TOOLS = [
  {
    name: "search_components",
    title: "Search Glaze components",
    description:
      "Search Glaze's registry of React components and blocks (interface, AI chat, agents, voice, animated icons, whole screens). Returns each match's name, kind and description. Call this before installing anything, so you only use names that exist.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Words to match, e.g. 'chat', 'model picker', 'sidebar', 'login'. Empty lists everything." },
        kind: { type: "string", enum: ["any", "component", "block", "theme"], description: "Limit to one kind. Default any." },
        limit: { type: "number", description: "Most results to return. Default 20, at most 200." },
      },
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "get_component",
    title: "Get a Glaze component's source",
    description:
      "The full registry item for one Glaze component or block: its files with their source, npm dependencies and the other Glaze items it needs. Use it to read the API (props, exports) before writing code that uses it.",
    inputSchema: {
      type: "object",
      properties: { name: { type: "string", description: "The item's name, as search_components gives it." } },
      required: ["name"],
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "get_install_command",
    title: "Install commands for Glaze items",
    description: "The exact shadcn CLI command that installs the named Glaze items into a project, checked against the registry.",
    inputSchema: {
      type: "object",
      properties: {
        names: { type: "array", items: { type: "string" }, description: "Item names, e.g. ['chat-window', 'model-picker']." },
        manager: { type: "string", enum: ["npm", "pnpm", "yarn", "bun"], description: "Package manager. Default npm." },
      },
      required: ["names"],
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "get_setup_guide",
    title: "Set up Glaze in a project",
    description: "How to add the Glaze theme, fonts and stylesheets to a React 19 + Tailwind 4 project, and how the four finishes (data-material) work. Call once before the first install.",
    inputSchema: { type: "object", properties: {} },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
]

const KIND = { "registry:ui": "component", "registry:block": "block", "registry:file": "theme" }
const RUNNERS = { npm: "npx", pnpm: "pnpm dlx", yarn: "yarn dlx", bun: "bunx --bun" }

class ToolError extends Error {}

/** Reads one file the site serves, through the Worker's assets binding (or any fetch in tests). */
async function asset(env, origin, path) {
  const res = await env.ASSETS.fetch(new Request(new URL(path, origin)))
  if (!res.ok) return null
  const type = res.headers.get("content-type") ?? ""
  // The single-page fallback answers unknown paths with index.html: that is not an item.
  if (type.includes("text/html")) return null
  return res.json()
}

async function loadIndex(env, origin) {
  const index = await asset(env, origin, "/r/index.json")
  if (!index) throw new ToolError("The registry index could not be read. Try again shortly.")
  return index
}

function score(item, words) {
  const name = item.name.toLowerCase()
  const hay = `${item.name} ${item.title ?? ""} ${item.description ?? ""}`.toLowerCase()
  let total = 0
  for (const word of words) {
    if (name === word) total += 10
    else if (name.includes(word)) total += 5
    else if (hay.includes(word)) total += 1
    else return 0
  }
  return total
}

/** Edit distance, for "did you mean". */
function distance(a, b) {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const row = [i]
    for (let j = 1; j <= b.length; j++) row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    prev = row
  }
  return prev[b.length]
}

const text = (value) => ({ content: [{ type: "text", text: typeof value === "string" ? value : JSON.stringify(value, null, 2) }] })

async function callTool(name, args, env, origin) {
  args ??= {}
  if (name === "get_setup_guide") return text(SETUP(origin))

  const index = await loadIndex(env, origin)
  const site = index.origin ?? origin
  const byName = new Map(index.items.map((item) => [item.name, item]))
  const suggest = (missing) => {
    const asked = missing.toLowerCase()
    const near = index.items
      .map((item) => ({ name: item.name, d: item.name.includes(asked) || asked.includes(item.name) ? 0 : distance(asked, item.name) }))
      .filter(({ name, d }) => d <= Math.max(2, Math.floor(name.length / 3)))
      .sort((a, b) => a.d - b.d)
      .slice(0, 5)
      .map(({ name }) => name)
    return near.length ? ` Did you mean: ${near.join(", ")}?` : " Use search_components to find the right name."
  }

  if (name === "search_components") {
    const words = String(args.query ?? "").toLowerCase().split(/\s+/).filter(Boolean)
    const kind = args.kind && args.kind !== "any" ? args.kind : null
    const limit = Math.min(Math.max(Number(args.limit) || 20, 1), 200)
    const results = index.items
      .filter((item) => !kind || KIND[item.type] === kind)
      .map((item) => ({ item, s: words.length ? score(item, words) : 1 }))
      .filter(({ s }) => s > 0)
      .sort((a, b) => b.s - a.s || a.item.name.localeCompare(b.item.name))
      .slice(0, limit)
      .map(({ item }) => ({ name: item.name, kind: KIND[item.type] ?? item.type, title: item.title, description: item.description }))
    return text({ total: results.length, results, install: `npx shadcn@latest add ${site}/r/<name>.json` })
  }

  if (name === "get_component") {
    const item = String(args.name ?? "").trim()
    if (!byName.has(item)) throw new ToolError(`No Glaze item is named "${item}".${suggest(item)}`)
    const full = await asset(env, origin, `/r/${item}.json`)
    if (!full) throw new ToolError(`The item "${item}" is listed but its file could not be read.`)
    const { $schema, ...rest } = full
    return text({ ...rest, install: `npx shadcn@latest add ${site}/r/${item}.json` })
  }

  if (name === "get_install_command") {
    const names = Array.isArray(args.names) ? args.names.map((n) => String(n).trim()).filter(Boolean) : []
    if (!names.length) throw new ToolError("Give at least one item name.")
    const missing = names.filter((n) => !byName.has(n))
    if (missing.length) throw new ToolError(`Not in the registry: ${missing.join(", ")}.${suggest(missing[0])}`)
    const runner = RUNNERS[args.manager] ?? RUNNERS.npm
    const command = `${runner} shadcn@latest add ${names.map((n) => `${site}/r/${n}.json`).join(" ")}`
    const theme = names.includes("glaze") ? "" : `\nIf the project does not have the theme yet, first: ${runner} shadcn@latest add ${site}/r/glaze.json (see get_setup_guide).`
    return text(`${command}${theme}`)
  }

  throw new RpcError(-32602, `Unknown tool: ${name}`)
}

class RpcError extends Error {
  constructor(code, message) {
    super(message)
    this.code = code
  }
}

async function answer(message, env, origin) {
  if (!message || message.jsonrpc !== "2.0" || typeof message.method !== "string") {
    return { jsonrpc: "2.0", id: message?.id ?? null, error: { code: -32600, message: "Invalid request" } }
  }
  const { id, method, params } = message
  // A notification (no id) gets no answer.
  if (id === undefined || id === null) return null
  try {
    let result
    switch (method) {
      case "initialize": {
        const asked = params?.protocolVersion
        result = {
          protocolVersion: PROTOCOLS.includes(asked) ? asked : PROTOCOLS[0],
          capabilities: { tools: { listChanged: false } },
          serverInfo: SERVER,
          instructions:
            "Glaze is a React component registry (shadcn-compatible) with four finishes set by data-material. Call get_setup_guide once, search_components before using any name, get_component to read an API, and get_install_command for the exact command.",
        }
        break
      }
      case "ping":
        result = {}
        break
      case "tools/list":
        result = { tools: TOOLS }
        break
      case "tools/call":
        try {
          result = await callTool(params?.name, params?.arguments, env, origin)
        } catch (error) {
          if (error instanceof ToolError) result = { ...text(error.message), isError: true }
          else throw error
        }
        break
      default:
        throw new RpcError(-32601, `Method not found: ${method}`)
    }
    return { jsonrpc: "2.0", id, result }
  } catch (error) {
    const code = error instanceof RpcError ? error.code : -32603
    return { jsonrpc: "2.0", id, error: { code, message: error instanceof Error ? error.message : "Internal error" } }
  }
}

const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "POST, GET, OPTIONS",
  "access-control-allow-headers": "content-type, accept, mcp-protocol-version, mcp-session-id, authorization",
  "access-control-expose-headers": "mcp-session-id",
}

const json = (body, status = 200) =>
  new Response(body === null ? null : JSON.stringify(body), {
    status,
    headers: { ...CORS, ...(body === null ? {} : { "content-type": "application/json" }), "cache-control": "no-store" },
  })

/** One HTTP request to /api/mcp. */
export async function handleMcp(request, env) {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS })
  // No server-initiated stream: say so, as the transport allows.
  if (request.method === "GET") return new Response("This MCP server takes POST only.", { status: 405, headers: { ...CORS, allow: "POST, OPTIONS" } })
  if (request.method === "DELETE") return new Response(null, { status: 405, headers: { ...CORS, allow: "POST, OPTIONS" } })
  if (request.method !== "POST") return new Response(null, { status: 405, headers: CORS })

  let body
  try {
    body = await request.json()
  } catch {
    return json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, 400)
  }
  const origin = new URL(request.url).origin
  if (Array.isArray(body)) {
    const answers = (await Promise.all(body.map((m) => answer(m, env, origin)))).filter(Boolean)
    return answers.length ? json(answers) : json(null, 202)
  }
  const reply = await answer(body, env, origin)
  return reply ? json(reply) : json(null, 202)
}
