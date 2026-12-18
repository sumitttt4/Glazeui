const { chromium } = require("playwright-core")
const assert = require("node:assert/strict")
;(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROME_BIN || "/usr/bin/chromium",
    args: ["--no-sandbox", "--no-proxy-server"],
  })
  try {
    const p = await b.newPage()
    const base = process.env.TEST_URL || "http://localhost:3000"
    p.setDefaultTimeout(6500)
    const errors = []
    p.on("pageerror", (e) => errors.push(e.message))
    for (const width of [1360, 375]) {
      await p.setViewportSize({ width, height: 855 })
      for (const name of ["home", "docs", "pro"]) {
        await p.goto(base + "/" + (name === "home" ? "" : name))
        await p.locator("h1").first().waitFor()
        await p.waitForTimeout(550)
        await p.screenshot({ path: "/tmp/" + name + width + ".jpg" })
        console.log(
          name,
          width,
          await p.title(),
          await p.evaluate(() => document.documentElement.scrollWidth),
        )
        assert(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        )
        if (name === "home") {
          await p
            .locator("[aria-label='Finish or light study'] button")
            .last()
            .click()
          assert.equal(
            await p
              .locator("[aria-label='Finish or light study'] button")
              .last()
              .getAttribute("aria-checked"),
            "true",
          )
        }
        if (name === "docs") {
          await p.locator(".guide-heading button").click()
          await p.reload()
          await p.locator(".guide-heading button[aria-pressed=true]").waitFor()
          await p.locator(".guide-heading button").click()
        }
      }
    }
    await p.setViewportSize({ width: 1360, height: 855 })
    await p.keyboard.press("Control+k")
    await p
      .getByPlaceholder("Search docs, components and blocks…")
      .fill("Thread Rose")
    await p
      .locator("[role=option]")
      .filter({ hasText: /Thread Rose/i })
      .first()
      .click()
    await p.waitForURL("**/pro?block=thread-rose")
    await p.locator(".lab-stage").waitFor()
    let calls = 0,
      paid = false
    await p.route("**/api/me", (r) =>
      r.fulfill({
        json: {
          signedIn: true,
          enabled: true,
          price: "$99",
          pro: paid && ++calls > 1,
        },
      }),
    )
    await p.route("**/api/checkout", (r) =>
      r.fulfill({ status: 503, json: {} }),
    )
    await p.goto(base + "/pro")
    await p.getByText("Unlock Pro with Polar").click()
    await p.getByText(/Checkout could not open/).waitFor()
    await p.getByText("Check again", { exact: true }).click()
    await p.getByText(/Your first three/).waitFor()
    paid = true
    await p.goto(base + "/pro?paid=1")
    await p.getByText(/Confirming your payment/).waitFor()
    assert.equal(await p.getByText("Unlock Pro with Polar").count(), 0)
    await p.getByText(/Pro is active/).waitFor()
    assert.equal(await p.locator('a[download][href$=".zip"]').count(), 3)
    assert.deepEqual(errors, [])
    console.log("Account recovery and payment confirmation passed")
  } finally {
    await b.close()
  }
})()
