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
    const errors = []
    p.on("pageerror", (e) => {
      errors.push(e.message)
      console.error(e.message)
    })
    p.on("console", (m) => {
      if (m.type() === "error") console.error(m.text().slice(0, 200))
    })
    p.setDefaultTimeout(5500)
    await p.route("**/api/me", (r) =>
      r.fulfill({
        json: { signedIn: false, loginEnabled: true, price: "$79" },
      }),
    )
    await p.goto(url + "/pro?block=wave-trim")
    await p.locator(".gz75").waitFor({ timeout: 30000 })
    await p.locator(".collection-lab").screenshot({ path: "/tmp/studio.png" })
    for (const width of [1320, 375]) {
      await p.setViewportSize({ width, height: 950 })
      for (const [i, item] of items.entries()) {
        const findings = await p.evaluate(
          async ({ item, width }) => {
            const res = []
            const frame = () => document.querySelector(".gz75")
            const click = async (sel) => {
              document.querySelector(sel).click()
              await new Promise(requestAnimationFrame)
            }
            await click('[data-block="' + item.name + '"]')
            if (
              !frame()
                ?.innerText.toLowerCase()
                .includes(item.title.toLowerCase())
            )
              res.push("wrong title")
            if (
              frame()?.querySelectorAll(
                "button:not(:disabled),input,summary,textarea",
              ).length === 0
            )
              res.push("no interaction")
            for (const el of [
              document.body,
              frame(),
              ...frame().querySelectorAll("div,button,article,output,label"),
            ]) {
              if (
                el.clientWidth > 0 &&
                el.scrollWidth > el.clientWidth + 3 &&
                getComputedStyle(el).overflowX !== "auto"
              )
                res.push(
                  "overflow " +
                    el.className +
                    " " +
                    el.clientWidth +
                    "→" +
                    el.scrollWidth +
                    " " +
                    el.innerText.slice(0, 15),
                )
            }
            for (const phase of [
              "loading",
              "empty",
              "error",
              "success",
              "disabled",
              "ready",
            ]) {
              await click('[data-state="' + phase + '"]')
              if (frame()?.dataset.phase !== phase) res.push("state " + phase)
              if (phase === "disabled" && !frame().querySelector("[inert]"))
                res.push("not inert")
              if (phase === "error") {
                await click(".gz75 button")
                if (frame().dataset.phase !== "ready") res.push("retry")
              }
            }
            return res
          },
          { item, width },
        )
        if (findings.length) {
          console.log(width, item.name, findings)
          errors.push(item.name)
        }
        if ([0, 50, 54, 55, 58, 60, 70, 74].includes(i))
          await p
            .locator(".lab-stage")
            .screenshot({ path: "/tmp/live-" + width + "-" + i + ".png" })
      }
      console.log(width, items.length, "blocks checked")
    }
    assert.deepEqual(errors, [])
  } finally {
    await b.close()
  }
})()
