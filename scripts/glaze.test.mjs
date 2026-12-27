import assert from "node:assert/strict"
import { existsSync, readdirSync, readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import test, { after, before } from "node:test"
import { fileURLToPath } from "node:url"
import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { createServer } from "vite"
import { blockMetadata } from "./block-metadata.mjs"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
let vite

before(async () => {
  vite = await createServer({
    root,
    logLevel: "silent",
    optimizeDeps: { noDiscovery: true },
    server: { middlewareMode: true, watch: null },
    appType: "custom",
  })
})

after(async () => {
  await vite?.close()
})

test("applyAccent sets accessible foreground contrast and resets on invalid input", async () => {
  const props = new Map()
  const dataset = {}
  const prevDoc = globalThis.document
  globalThis.document = {
    documentElement: {
      dataset,
      style: {
        setProperty: (k, v) => props.set(k, v),
        removeProperty: (k) => props.delete(k),
      },
    },
  }
  try {
    const { applyAccent } = await vite.ssrLoadModule("/src/site/accent.ts")
    applyAccent("#2445e6")
    assert.equal(dataset.accent, "custom")
    assert.equal(props.get("--accent-solid"), "#2445e6")
    assert.equal(props.get("--accent-on"), "#ffffff")

    applyAccent("#fde047")
    assert.equal(props.get("--accent-on"), "#000000")

    applyAccent("not-a-hex")
    assert.equal(dataset.accent, undefined)
    assert.equal(props.has("--accent-solid"), false)
    assert.equal(props.has("--accent-on"), false)
  } finally {
    globalThis.document = prevDoc
  }
})

test("pages metadata stays decoupled from full markdown blocks and tracks block count", async () => {
  const { blockCount, pages, resolveHref, urlOf } = await vite.ssrLoadModule("/src/site/pages.ts")
  const expectedBlocks = blockMetadata(readFileSync(join(root, "src/blocks/index.ts"), "utf8")).size
  assert.equal(blockCount, expectedBlocks)
  assert.ok(pages.length > 50)
  assert.equal("blocks" in pages[0], false)

  assert.equal(urlOf({ slug: "introduction", section: "docs", title: "Introduction", description: "" }), "/docs")
  assert.equal(urlOf({ slug: "button", section: "components", title: "Button", description: "" }), "/docs/components/button")
  assert.deepEqual(resolveHref("/docs/components/base/button#api"), { to: "/docs/components/button#api" })
  assert.deepEqual(resolveHref("/studies/light"), { href: "https://ui.shadcn.com/studies/light" })
  assert.deepEqual(resolveHref("https://glazeui.xyz"), { href: "https://glazeui.xyz" })
})

test("registry.json and generated artifacts reference existing files with no legacy fork URLs", () => {
  const registry = JSON.parse(readFileSync(join(root, "registry.json"), "utf8"))
  assert.equal(registry.name, "glaze")
  assert.ok(registry.items.length >= 90)
  for (const item of registry.items) {
    for (const file of item.files) {
      assert.equal(existsSync(join(root, file.path)), true, `Missing registry file: ${file.path}`)
    }
    for (const dep of item.registryDependencies ?? []) {
      assert.equal(dep.includes("deeplethe/"), false, `Unexpected legacy dependency: ${dep}`)
    }
  }

  const llms = readFileSync(join(root, "public/llms.txt"), "utf8")
  assert.match(llms, /npx shadcn@latest add https:\/\/glazeui\.xyz\/r\/glaze\.json/)
  assert.match(llms, /\/api\/mcp/)
})

test("core Glaze UI and AI/voice components render valid accessible markup in SSR", async () => {
  const { VoiceOrb } = await vite.ssrLoadModule("/src/components/ui/voice-orb.tsx")
  const { TokenCounter } = await vite.ssrLoadModule("/src/components/ui/token-counter.tsx")
  const { StatusCallout } = await vite.ssrLoadModule("/src/components/ui/status-callout.tsx")
  const { ToneBadge } = await vite.ssrLoadModule("/src/components/ui/tone-badge.tsx")
  const { ColorSurface } = await vite.ssrLoadModule("/src/components/ui/color-surface.tsx")
  const { MaterialPicker } = await vite.ssrLoadModule("/src/components/ui/material-picker.tsx")
  const { StreamingText } = await vite.ssrLoadModule("/src/components/ui/streaming-text.tsx")
  const { DotLoader } = await vite.ssrLoadModule("/src/components/ui/dot-loader.tsx")

  const orbHtml = renderToStaticMarkup(React.createElement(VoiceOrb, { state: "listening", level: 0.6 }))
  assert.match(orbHtml, /data-slot="voice-orb"/)
  assert.match(orbHtml, /data-state="listening"/)
  assert.match(orbHtml, /aria-label="Voice assistant listening"/)

  const tinyHtml = renderToStaticMarkup(React.createElement(TokenCounter, { used: 100, limit: 200_000 }))
  assert.match(tinyHtml, /&lt;1%/)

  const noLimitHtml = renderToStaticMarkup(React.createElement(TokenCounter, { used: 500, limit: 0 }))
  assert.match(noLimitHtml, />-<\/button>/)

  const errHtml = renderToStaticMarkup(React.createElement(StatusCallout, { status: "error", title: "Failed" }, "Details"))
  assert.match(errHtml, /role="alert"/)
  assert.match(errHtml, /data-tone="clay"/)

  const badgeHtml = renderToStaticMarkup(React.createElement(ToneBadge, { tone: "fern" }, "Ready"))
  assert.match(badgeHtml, /data-tone="fern"/)

  const surfaceHtml = renderToStaticMarkup(React.createElement(ColorSurface, { tone: "ocean" }, "Body"))
  assert.match(surfaceHtml, /data-slot="color-surface"/)

  const pickerHtml = renderToStaticMarkup(React.createElement(MaterialPicker, { value: "aurora", onValueChange: () => {} }))
  assert.match(pickerHtml, /role="radiogroup"/)
  assert.match(pickerHtml, /aria-checked="true"/)

  const streamHtml = renderToStaticMarkup(React.createElement(StreamingText, { text: "Hello Glaze", speed: 0 }))
  assert.match(streamHtml, /Hello/)
  assert.match(streamHtml, /Glaze/)

  const dotsHtml = renderToStaticMarkup(React.createElement(DotLoader))
  assert.match(dotsHtml, /bg-status-running/)
})

test("light studies render all five motifs with scoped stage accents", async () => {
  const { LIGHT_STAGES, stageAccent } = await vite.ssrLoadModule("/src/studies/light/stages.ts")
  assert.deepEqual(
    LIGHT_STAGES.map((s) => s.slug),
    ["genda", "mor", "diya", "kolam", "bawdi"]
  )
  for (const study of LIGHT_STAGES) {
    const html = renderToStaticMarkup(React.createElement(study.Art, { still: true, label: study.name }))
    assert.match(html, /<svg/)
    const vars = stageAccent(study)
    assert.equal(vars["--primary"], study.accent)
  }
})

test("the site leads to a block's page, never to the bare window its frame shows", () => {
  // /view/<name> has no menu and no way back: it is for frames, and for the viewer's own "full screen" button.
  for (const folder of ["src/pages", "src/site"]) {
    for (const file of readdirSync(join(root, folder)).filter((f) => f.endsWith(".tsx") && !f.startsWith("dev-"))) {
      const text = readFileSync(join(root, folder, file), "utf8")
      assert.doesNotMatch(text, /(?:href|to)=(?:"|\{`)(?:\$\{base\})?\/view\//, `${folder}/${file} links to /view/: use /blocks/<name>`)
    }
  }
})

test("examples load no picture that is not there, and name every icon-only button", () => {
  for (const file of readdirSync(join(root, "src/examples")).filter((f) => f.endsWith(".tsx"))) {
    const text = readFileSync(join(root, "src/examples", file), "utf8")
    for (const [, path] of text.matchAll(/["'](\/[\w/-]+\.(?:png|jpe?g|svg|webp))["']/g)) assert.ok(existsSync(join(root, "public", path)), `${file} shows ${path}, which is not in public/`)
    for (const [, name, props, inside] of text.matchAll(/<(Button|InputGroupButton)\b([^<>]*size="icon[^<>]*)>([\s\S]*?)<\/\1>/g)) {
      const words = inside.replace(/<[^>]*>/g, "").trim()
      assert.ok(words || /aria-label/.test(props), `${file}: a ${name} with only an icon needs an aria-label`)
    }
  }
})

test("a badge given its own colour keeps it", () => {
  assert.doesNotMatch(readFileSync(join(root, "src/solid-glass.css"), "utf8"), /\[data-slot="badge"\]\[data-variant="default"\]/)
})
