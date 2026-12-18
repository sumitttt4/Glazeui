import { readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"
import { execFileSync } from "node:child_process"
import assert from "node:assert/strict"
import blocks from "../src/pro.json" with { type: "json" }
const dir = process.env.GLAZE_RELEASE_DIR || "../glaze-private/release"
const archives = ["starter", "saas", "docs"]
assert.equal(new Set(blocks).size, 100)
assert.deepEqual(
  readdirSync(dir).sort(),
  [
    ...blocks.map((x) => x + ".json"),
    ...archives.map((x) => x + ".zip"),
  ].sort(),
)
for (const name of blocks) {
  const item = JSON.parse(readFileSync(join(dir, name + ".json"), "utf8"))
  assert.equal(item.name, name)
  assert.equal(item.type, "registry:block")
  assert.ok(
    item.files.length &&
      item.files.every(
        (x) => x.content && x.target === "components/glaze/" + name + ".tsx",
      ),
    name,
  )
}
for (const name of archives) {
  const file = join(dir, name + ".zip")
  execFileSync("unzip", ["-tq", file])
  const paths = execFileSync("unzip", ["-Z1", file], { encoding: "utf8" })
    .trim()
    .split("\n")
  for (const path of [
    "app/page.jsx",
    "package.json",
    "package-lock.json",
    "README.md",
  ])
    assert.ok(paths.includes(path), name + " missing " + path)
  assert.ok(
    !paths.some(
      (p) =>
        p.startsWith("/") ||
        /(^|\/)(\.\.|\.env.*|\.data|node_modules|\.next|\.git)(\/|$)/.test(p),
    ),
    name,
  )
}
console.log(
  "Private release verified locally — 100 registry items and three starter archives",
)
if (process.argv.includes("--polar")) {
  const e = process.env
  assert.ok(
    e.POLAR_TOKEN && e.POLAR_PRODUCT && e.POLAR_FULL_RELEASE === "1",
    "Full release configuration missing",
  )
  assert.ok(
    ["production", "sandbox"].includes(e.POLAR_ENV),
    "Set POLAR_ENV explicitly",
  )
  const api =
    e.POLAR_ENV === "production"
      ? "https://api.polar.sh"
      : "https://sandbox-api.polar.sh"
  async function verify(id, currency, amount) {
    const r = await fetch(api + "/v1/products/" + encodeURIComponent(id), {
      headers: { Authorization: "Bearer " + e.POLAR_TOKEN },
      redirect: "error",
      signal: AbortSignal.timeout(10000),
    })
    assert.ok(r.ok, "Polar product lookup failed (" + r.status + ")")
    const product = await r.json()
    assert.ok(
      product.id === id &&
        !product.is_archived &&
        product.is_recurring === false,
      "Expected active one-time product",
    )
    const prices = product.prices.filter(
      (p) => !p.is_archived && p.price_currency === currency,
    )
    assert.ok(
      prices.length === 1 &&
        prices[0].amount_type === "fixed" &&
        prices[0].price_amount === amount,
      "Expected one fixed " + currency + " price of " + amount + " minor units",
    )
    console.log("Verified " + e.POLAR_ENV + " " + currency + " offer")
  }
  await verify(e.POLAR_PRODUCT, "usd", 9900)
  if (e.POLAR_INDIA) await verify(e.POLAR_INDIA, "inr", 219900)
}
