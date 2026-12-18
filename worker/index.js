/**
 * The site's Worker. Static files (the app, /r/*.json, /llms.txt) are served by the assets
 * binding; only /api/* reaches this code (see run_worker_first in wrangler.jsonc).
 *
 *   /api/mcp        Glaze's MCP server (worker/mcp.js)
 *   /api/waitlist   Glaze Pro early-access sign-up. Stored in the WAITLIST KV namespace when one
 *                   is bound; without it the endpoint answers 503 and the page offers email.
 */
import { handleMcp } from "./mcp.js"

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/

export async function handleWaitlist(request, env) {
  if (request.method !== "POST") return new Response(null, { status: 405, headers: { allow: "POST" } })
  if (!env.WAITLIST) return Response.json({ ok: false, error: "unavailable" }, { status: 503 })
  let body
  try {
    body = await request.json()
  } catch {
    return Response.json({ ok: false, error: "invalid" }, { status: 400 })
  }
  const email = String(body?.email ?? "").trim().toLowerCase()
  if (!EMAIL.test(email) || email.length > 254) return Response.json({ ok: false, error: "email" }, { status: 400 })
  const key = `email:${email}`
  if (!(await env.WAITLIST.get(key))) {
    await env.WAITLIST.put(
      key,
      JSON.stringify({ email, at: new Date().toISOString(), source: String(body?.source ?? "pro").slice(0, 40), country: request.cf?.country ?? null })
    )
  }
  return Response.json({ ok: true })
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url)
    if (pathname === "/api/mcp" || pathname === "/api/mcp/") return handleMcp(request, env)
    if (pathname === "/api/waitlist") return handleWaitlist(request, env)
    if (pathname.startsWith("/api/")) return new Response("Not found", { status: 404 })
    return env.ASSETS.fetch(request)
  },
}
