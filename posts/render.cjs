// Renders the Glaze Pro sneak-peek posts from the dev server: node posts/render.cjs [baseUrl]
const { chromium } = require('playwright')
const base = process.argv[2] || 'http://localhost:5173'
const ids = ['cover', 'approvals', 'states', 'eval', 'permissions', 'checkout']
const size = { wide: [2000, 1125], tall: [1080, 1350] }
;(async () => {
  const b = await chromium.launch()
  const errs = []
  for (const [format, [w, h]] of Object.entries(size)) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 })
    p.on('pageerror', (e) => errs.push(e.message))
    for (const id of ids) {
      await p.goto(`${base}/dev/posts?n=${id}&format=${format}`, { waitUntil: 'networkidle' })
      await p.evaluate(() => document.fonts.ready)
      await p.waitForTimeout(900)
      await p.locator('[data-post]').screenshot({ path: `${__dirname}/${id}-${format}.png` })
    }
    await p.close()
  }
  console.log('errors:', errs.length ? errs : 'none')
  await b.close()
})()
