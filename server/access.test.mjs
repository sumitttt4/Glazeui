import test from "node:test"
import assert from "node:assert/strict"
import worker from "./index.mjs"
import fs from "node:fs"
import blocks from "../src/pro.json" with { type: "json" }
const origin = "https://glazeui.xyz"
const env = {
  GITHUB_ID: "test",
  GITHUB_SECRET: "test",
  POLAR_TOKEN: "fake",
  POLAR_PRODUCT: "global",
  POLAR_INDIA: "india",
  DB: {
    prepare() {
      return {
        bind() {
          return {
            first: async () => ({ id: "github-1", email: "test@example.com" }),
          }
        },
      }
    },
  },
  PRIVATE: { get: async (name) => ({ body: "protected " + name }) },
}
function call(path, headers = {}, body, country) {
  const req = new Request(origin + "/api/" + path, {
    headers,
    method: body ? "POST" : "GET",
    body: body && JSON.stringify(body),
  })
  req.cf = { country }
  return worker.fetch(req, env)
}
const session = { Cookie: "__Host-session=test", Origin: origin }
const cli = { Authorization: "Bearer fake" }
test("signed out, CSRF and token scope", async () => {
  assert.equal((await call("r/yantra.json")).status, 401)
  assert.equal(
    (await call("checkout", { ...session, Origin: "https://example.com" }, {}))
      .status,
    403,
  )
  assert.equal(
    (await call("checkout", { ...cli, Origin: origin }, {})).status,
    403,
  )
  assert.equal((await call("callback?state=bad")).status, 403)
})
test("catalog, three free items, refunds, private starter and checkout metadata", async (t) => {
  let order
  let checkout
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.ok(url.startsWith("https://sandbox-api.polar.sh/"))
    if (url.includes("checkouts/")) {
      checkout = JSON.parse(options.body)
      return Response.json({
        url: "https://sandbox.polar.sh/checkout",
        product_id: checkout.products[0],
        product: { is_recurring: false },
        currency: checkout.currency,
        amount: checkout.currency === "inr" ? 219900 : 4900,
      })
    }
    assert.equal(
      new URL(url).searchParams.get("external_customer_id"),
      "github-1",
    )
    return Response.json({ items: order ? [order] : [] })
  })
  assert.equal(new Set(blocks).size, 100)
  const catalog = JSON.parse(fs.readFileSync("src/collection.json", "utf8"))
  assert.deepEqual(
    catalog.map((item) => item.name),
    blocks,
  )
  for (const [i, name] of blocks.entries()) {
    assert.equal(
      (await call("r/" + name + ".json", cli)).status,
      i < 3 ? 200 : 403,
    )
  }
  for (const country of ["IN", "US"]) {
    assert.equal((await call("checkout", session, {}, country)).status, 303)
    assert.deepEqual(checkout.products, [country === "IN" ? "india" : "global"])
    assert.equal(checkout.metadata.glaze_uid, "github-1")
  }
  order = {
    status: "paid",
    paid: true,
    refunded_amount: 0,
    metadata: checkout.metadata,
    product_id: "global",
  }
  for (const slug of ["starter", "saas", "docs"]) {
    const archive = await call(slug + ".zip", session)
    assert.equal(archive.status, 200)
    assert.equal(await archive.text(), "protected " + slug + ".zip")
    assert.equal((await call(slug + ".zip", cli)).status, 403)
    assert.equal((await call("r/" + slug + ".json", cli)).status, 404)
  }
  assert.equal((await call("r/solar-arc.json", cli)).status, 200)
  order.metadata.glaze_uid = "another"
  assert.equal((await call("starter.zip", session)).status, 403)
  order.metadata.glaze_uid = "github-1"
  order.refunded_amount = 4900
  for (const slug of ["saas", "docs"])
    assert.equal((await call(slug + ".zip", session)).status, 403)
  assert.equal((await call("starter.zip", session)).status, 403)
  const m = await call("mcp", cli, {
    jsonrpc: "2.0",
    id: 1,
    method: "tools/call",
    params: { name: "glaze", arguments: { name: "pro/solar-arc" } },
  })
  assert.equal((await m.json()).result.isError, true)
})
test("public MCP negotiation and catalog", async () => {
  const rpc = async (method) =>
    (
      await call(
        "mcp",
        {},
        { jsonrpc: "2.0", method, id: 1, params: { name: "glaze" } },
      )
    ).json()
  assert.equal((await rpc("initialize")).result.serverInfo.name, "glaze")
  assert.match((await rpc("tools/call")).result.content[0].text, /pro\/yantra/)
  assert.equal(
    (
      await call(
        "mcp",
        {},
        { jsonrpc: "2.0", method: "notifications/initialized" },
      )
    ).status,
    202,
  )
})
test("each study pairs its accent with legible normal text", () => {
  const file = fs.readFileSync("src/studies/light/stages.ts", "utf8")
  const pairs = [...file.matchAll(/accent: "#(\w{6})", on: "#(\w{6})"/g)]
  assert.equal(pairs.length, 5)
  function luminance(hex) {
    return hex.match(/../g).reduce((v, x, i) => {
      const c = parseInt(x, 16) / 255
      return (
        v +
        [0.2126, 0.7152, 0.0722][i] *
          (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
      )
    }, 0)
  }
  for (const [, a, b] of pairs) {
    const x = luminance(a),
      y = luminance(b)
    assert.ok((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) >= 4.5, a)
  }
})

test("batch pricing preserves existing offers and sandbox access", async () => {
  const req = () => new Request(origin + "/api/me")
  for (const [settings, expected] of [
    [{}, "$99"],
    [{ POLAR_PRODUCT: "full", POLAR_FULL_RELEASE: "1" }, "$99"],
    [{ POLAR_PRODUCT: "old" }, "$49"],
    [{ POLAR_PRODUCT: "new", POLAR_BATCH_2: "1" }, "$79"],
  ]) {
    const response = await worker.fetch(req(), settings)
    const info = await response.json()
    assert.equal(info.price, expected)
    assert.equal(info.enabled, false)
    assert.equal(info.signedIn, false)
  }
})
test("full release validates the one-time offer, checkout destination and existing ownership", async (t) => {
  const config = { ...env, POLAR_FULL_RELEASE: "1" }
  const buy = (offer = "USD99") =>
    worker.fetch(
      new Request(origin + "/api/checkout", {
        method: "POST",
        headers: {
          ...session,
          Accept: "application/json",
          "X-Glaze-Offer": offer,
        },
      }),
      config,
    )
  let count = 0,
    owned = false
  const data = {
    url: "https://checkout.polar.sh/session",
    product_id: "global",
    product: { is_recurring: false },
    currency: "usd",
    amount: 9900,
  }
  t.mock.method(globalThis, "fetch", async (url, opts) => {
    if (url.includes("orders/"))
      return Response.json({
        items: owned
          ? [
              {
                status: "paid",
                paid: true,
                refunded_amount: 0,
                metadata: { glaze_uid: "github-1" },
                product_id: "global",
              },
            ]
          : [],
      })
    count++
    const payload = JSON.parse(opts.body)
    assert.equal(payload.currency, "usd")
    assert.equal(payload.success_url, origin + "/pro?paid=1")
    return Response.json(data)
  })
  assert.equal((await buy("USD49")).status, 409)
  assert.equal(count, 0)
  assert.deepEqual(await (await buy()).json(), { url: data.url })
  for (const patch of [
    { amount: 7900 },
    { currency: "inr" },
    { product: { is_recurring: true } },
    { product_id: "other" },
    { url: "https://polar.sh.invalid/" },
  ]) {
    const original = { ...data }
    Object.assign(data, patch)
    assert.equal((await buy()).status, 502)
    Object.assign(data, original)
  }
  owned = true
  assert.deepEqual(await (await buy()).json(), { pro: true })
  assert.equal(count, 6)
})
