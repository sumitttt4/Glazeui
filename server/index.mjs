import registry from "../registry.json" with { type: "json" }
import blocks from "../src/pro.json" with { type: "json" }
const names = registry.items.map((x) => x.name)
const json = (x, status = 200) =>
  Response.json(x, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  })
const fail = (status, error) => json({ error }, status)
const hash = async (s) =>
  Array.from(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)),
    ),
    (v) => v.toString(16).padStart(2, "0"),
  ).join("")
function cookie(req, key) {
  return req.headers
    .get("Cookie")
    ?.split(/; */)
    .find((v) => v.startsWith("__Host-" + key + "="))
    ?.split("=")[1]
}
function redirect(location, key, value, seconds) {
  return new Response(null, {
    status: 303,
    headers: {
      location,
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
      "Set-Cookie":
        "__Host-" +
        key +
        "=" +
        value +
        "; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=" +
        seconds,
    },
  })
}
async function request(url, opts) {
  const res = await fetch(url, { ...opts, signal: AbortSignal.timeout(9000) })
  if (!res.ok) throw Error("Provider unavailable")
  return res.json()
}
async function github(req, e, url) {
  const callback = url.origin + "/api/callback"
  if (!e.GITHUB_ID || !e.GITHUB_SECRET) return fail(503, "GitHub unavailable")
  if (url.pathname === "/api/login") {
    const state = crypto.randomUUID()
    return redirect(
      "https://github.com/login/oauth/authorize?" +
        new URLSearchParams({
          client_id: e.GITHUB_ID,
          redirect_uri: callback,
          state,
          scope: "user:email",
        }),
      "state",
      state,
      600,
    )
  }
  const state = url.searchParams.get("state")
  if (!state || state !== cookie(req, "state"))
    return fail(403, "Invalid sign-in state")
  const { access_token } = await request(
    "https://github.com/login/oauth/access_token",
    {
      method: "POST",
      headers: { Accept: "application/json" },
      body: new URLSearchParams({
        client_id: e.GITHUB_ID,
        client_secret: e.GITHUB_SECRET,
        code: url.searchParams.get("code"),
        redirect_uri: callback,
      }),
    },
  )
  if (!access_token) return fail(401, "Sign-in failed")
  const headers = {
    Authorization: "Bearer " + access_token,
    "User-Agent": "GlazeUI",
  }
  const { id } = await request("https://api.github.com/user", { headers })
  const email = (
    await request("https://api.github.com/user/emails", { headers })
  ).find((x) => x.primary && x.verified)?.email
  if (!email || !id) return fail(403, "Verified primary email required")
  const sid = crypto.randomUUID(),
    uid = "github-" + id,
    ttl = 604800
  await e.DB.batch([
    e.DB.prepare(
      "INSERT INTO users(id,email) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET email=excluded.email",
    ).bind(uid, email),
    e.DB.prepare("DELETE FROM sessions WHERE expires<=?").bind(Date.now()),
    e.DB.prepare("INSERT INTO sessions VALUES(?,?,?)").bind(
      await hash(sid),
      uid,
      Date.now() + ttl * 1000,
    ),
  ])
  return redirect("/pro", "session", sid, ttl)
}
function polar(e, path, body) {
  return request(
    (e.POLAR_ENV === "production"
      ? "https://api.polar.sh"
      : "https://sandbox-api.polar.sh") +
      "/v1/" +
      path,
    {
      method: body ? "POST" : "GET",
      headers: {
        Authorization: "Bearer " + e.POLAR_TOKEN,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    },
  )
}
async function paid(e, user) {
  if (!e.POLAR_TOKEN || !e.POLAR_PRODUCT) return false
  const products = [
    e.POLAR_PRODUCT,
    e.POLAR_INDIA,
    ...(e.POLAR_LEGACY || "").split(","),
  ]
    .map((id) => id?.trim())
    .filter(Boolean)
  const q = new URLSearchParams({
    external_customer_id: user.id,
    status: "paid",
    limit: "100",
  })
  for (const p of products) q.append("product_id", p)
  const { items } = await polar(e, "orders/?" + q)
  return items.some(
    (o) =>
      o.paid &&
      o.status === "paid" &&
      o.refunded_amount === 0 &&
      products.includes(o.product_id) &&
      o.metadata?.glaze_uid === user.id,
  )
}
async function item(e, user, name, archive = false) {
  if (!user) return fail(401, "Sign in or supply a registry token")
  if (
    archive
      ? !["starter", "saas", "docs"].includes(name)
      : !blocks.includes(name)
  )
    return fail(404, "Unknown block")
  if (!blocks.slice(0, 3).includes(name) && !(await paid(e, user)))
    return fail(403, "Pro required")
  const file = await e.PRIVATE.get(name + (archive ? ".zip" : ".json"))
  if (!file) return fail(404, "Release unavailable")
  return new Response(file.body, {
    headers: {
      "Cache-Control": "private, no-store",
      "Content-Type": archive ? "application/zip" : "application/json",
    },
  })
}
async function mcp(req, e, user, url) {
  let m
  try {
    m = await req.json()
  } catch {
    return json(
      {
        jsonrpc: "2.0",
        id: null,
        error: { code: -32700, message: "Invalid JSON" },
      },
      400,
    )
  }
  const reply = (result) => json({ jsonrpc: "2.0", id: m?.id ?? null, result })
  const error = (code, message) =>
    json({ jsonrpc: "2.0", id: m?.id ?? null, error: { code, message } })
  if (m?.jsonrpc !== "2.0" || typeof m.method !== "string")
    return error(-32600, "Invalid request")
  if (m.id === undefined) return new Response(null, { status: 202 })
  if (m.method === "initialize")
    return reply({
      protocolVersion: ["2025-03-26", "2025-06-18", "2025-11-25"].includes(
        m.params?.protocolVersion,
      )
        ? m.params.protocolVersion
        : "2025-06-18",
      capabilities: { tools: {} },
      serverInfo: { name: "glaze", version: "1.0.0" },
    })
  if (m.method === "ping") return reply({})
  if (m.method === "tools/list")
    return reply({
      tools: [
        {
          name: "glaze",
          description:
            "List items or fetch source and installation instructions. Prefix premium names with pro/.",
          inputSchema: {
            type: "object",
            properties: { name: { type: "string" } },
          },
        },
      ],
    })
  if (m.method !== "tools/call") return error(-32601, "Method not found")
  if (m.params?.name !== "glaze") return error(-32602, "Unknown tool")
  const name = m.params.arguments?.name
  const result = (text, isError = false) =>
    reply({ content: [{ type: "text", text }], isError })
  if (!name)
    return result([...names, ...blocks.map((b) => "pro/" + b)].join("\n"))
  if (typeof name !== "string") return error(-32602, "Invalid name")
  if (name.startsWith("pro/")) {
    const res = await item(e, user, name.slice(4))
    return result(await res.text(), !res.ok)
  }
  if (!names.includes(name)) return result("Unknown component", true)
  const path = "/r/" + name + ".json"
  const res = await e.ASSETS.fetch(new URL(path, url).href)
  return result(
    "npx shadcn@latest add https://glazeui.xyz" +
      path +
      "\n" +
      (await res.text()),
    !res.ok,
  )
}
async function handle(req, e) {
  const url = new URL(req.url),
    p = url.pathname
  if (!p.startsWith("/api/")) return e.ASSETS.fetch(req)
  const post = req.method === "POST"
  if (
    (req.headers.has("Origin") && req.headers.get("Origin") !== url.origin) ||
    (post && p !== "/api/mcp" && !req.headers.has("Origin"))
  )
    return fail(403, "Origin rejected")
  if (!post && req.method !== "GET") return fail(405, "Method unavailable")
  if (!post && ["/api/login", "/api/callback"].includes(p))
    return github(req, e, url)
  const bearer = req.headers.get("Authorization")?.match(/^Bearer (.+)$/)?.[1]
  const sid = cookie(req, "session")
  const user = bearer
    ? await e.DB.prepare("SELECT * FROM users WHERE token=?")
        .bind(await hash(bearer))
        .first()
    : sid
      ? await e.DB.prepare(
          "SELECT users.* FROM users JOIN sessions ON users.id=sessions.uid WHERE hash=? AND expires>?",
        )
          .bind(await hash(sid), Date.now())
          .first()
      : null
  if (p === "/api/mcp")
    return post ? mcp(req, e, user, url) : fail(405, "Use POST")
  const match = p.match(/^\/api\/r\/([a-z-]+)\.json$/)
  if (match && !post) return item(e, user, match[1])
  if (bearer) return fail(403, "Registry only")
  const usd =
    !e.POLAR_PRODUCT || e.POLAR_FULL_RELEASE === "1"
      ? 99
      : e.POLAR_BATCH_2 === "1"
        ? 79
        : 49
  const india = req.cf?.country === "IN" && !!e.POLAR_INDIA
  if (p === "/api/me" && !post)
    return json({
      signedIn: !!user,
      loginEnabled: !!(e.GITHUB_ID && e.GITHUB_SECRET),
      pro: user ? await paid(e, user) : false,
      india,
      price: "$" + usd,
      sandbox: e.POLAR_ENV !== "production",
      enabled: !!(e.POLAR_PRODUCT && e.POLAR_TOKEN),
      hasToken: !!user?.token,
    })
  if (!user) return fail(401, "Sign in first")
  const archive = p.match(/^\/api\/(starter|saas|docs)\.zip$/)
  if (archive && !post) return item(e, user, archive[1], true)
  if (!post) return fail(404, "Unknown route")
  if (p === "/api/logout") {
    await e.DB.prepare("DELETE FROM sessions WHERE hash=?")
      .bind(await hash(sid))
      .run()
    return redirect("/pro", "session", "", 0)
  }
  if (p === "/api/token") {
    const token = url.searchParams.has("revoke")
      ? null
      : crypto.randomUUID() + crypto.randomUUID()
    await e.DB.prepare("UPDATE users SET token=? WHERE id=?")
      .bind(token ? await hash(token) : null, user.id)
      .run()
    return json({ token })
  }
  if (p === "/api/checkout" && e.POLAR_PRODUCT && e.POLAR_TOKEN) {
    const wantsJson = req.headers.get("Accept") === "application/json"
    if (await paid(e, user))
      return wantsJson
        ? json({ pro: true })
        : Response.redirect(url.origin + "/pro", 303)
    const product = india ? e.POLAR_INDIA : e.POLAR_PRODUCT
    const currency = india ? "inr" : "usd",
      amount = india ? 2199 : usd
    const offer = req.headers.get("X-Glaze-Offer")
    if (offer && offer !== currency.toUpperCase() + amount)
      return fail(409, "Offer changed. Reload before purchasing.")
    const checkout = await polar(e, "checkouts/", {
      currency,
      products: [product],
      external_customer_id: user.id,
      customer_email: user.email,
      metadata: { glaze_uid: user.id },
      allow_discount_codes: false,
      success_url: url.origin + "/pro?paid=1",
      return_url: url.origin + "/pro",
    })
    if (
      checkout.product_id !== product ||
      checkout.product?.is_recurring !== false ||
      checkout.currency !== currency ||
      checkout.amount !== amount * 100
    )
      return fail(502, "Checkout does not match this offer")
    const target = new URL(checkout.url)
    if (
      target.protocol !== "https:" ||
      !(target.hostname === "polar.sh" || target.hostname.endsWith(".polar.sh"))
    )
      return fail(502, "Invalid Polar checkout")
    return wantsJson
      ? json({ url: target.href })
      : Response.redirect(target.href, 303)
  }
  return fail(404, "Unknown route")
}
export default {
  async fetch(req, e) {
    try {
      return await handle(req, e)
    } catch {
      return fail(503, "Service temporarily unavailable")
    }
  },
}
