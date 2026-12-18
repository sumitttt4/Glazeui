const { chromium } = require("playwright-core")
const assert = require("node:assert/strict")
const items = require("../src/collection.json")
const url = process.env.GLAZE_TEST_URL || "http://localhost:3000"
;(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROME_PATH || "/usr/bin/chromium",
    args: ["--no-sandbox"],
  })
  try {
    const p = await b.newPage({
      reducedMotion: "reduce",
      viewport: { width: 1320, height: 950 },
    })
    await p.goto(url + "/pro?block=yantra")
    await p.locator(".gz75").waitFor()
    await p.addScriptTag({ path: require.resolve("axe-core/axe.min.js") })
    const issues = []
    for (const item of items) {
      const results = await p.evaluate(async (name) => {
        document.querySelector('[data-block="' + name + '"]').click()
        await new Promise(requestAnimationFrame)
        const report = await axe.run(
          name === "yantra" ? ".collection-lab" : ".gz75",
          {
            runOnly: {
              type: "tag",
              values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
            },
          },
        )
        return report.violations.map((x) => [
          x.id,
          x.nodes.map((v) => [v.target[0], v.failureSummary]).slice(0, 2),
        ])
      }, item.name)
      if (results.length) {
        issues.push(item.name)
        console.log(item.name, JSON.stringify(results))
      }
    }
    console.log(
      items.length,
      "ready views tested.",
      issues.length,
      "with violations",
    )
    assert.deepEqual(issues, [])
  } finally {
    await b.close()
  }
})()
