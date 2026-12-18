const assert = require("node:assert/strict")
const { chromium } = require("playwright-core")
const items = require("../src/collection.json")
const url = process.env.GLAZE_TEST_URL || "http://localhost:3000"
;(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || "/usr/bin/chromium",
    args: ["--no-sandbox"],
  })
  try {
    const page = await browser.newPage({
      reducedMotion: "reduce",
      viewport: { width: 1180, height: 920 },
    })
    await page.goto(url + "/pro?block=yantra")
    await page.locator(".gz75").waitFor()
    const errors = []
    page.on("pageerror", (err) => errors.push(err.message))
    for (const item of items) {
      const failure = await page.evaluate(async (name) => {
        const raf = () => new Promise(requestAnimationFrame)
        document.querySelector('[data-block="' + name + '"]').click()
        await raf()
        const el = document.querySelector(".gz75")
        const buttons = Array.from(
          el.querySelectorAll("button:not([disabled])"),
        )
        const choose = (label) =>
          buttons.find((b) => b.textContent.includes(label))
        const special = {
          "shortcut-keys": "Clear",
          "json-workbench": "Format",
          "feedback-rail": "Partly",
          "priority-grid": "",
          "maintenance-window": "",
          "digest-rules": "Now",
          "review-queue": "Accept",
          "reading-path": "",
          "orbit-clock": "Muscat",
          "snippet-shelf": "bun",
          "retry-ladder": "Linear",
          "schema-browser": "",
          "light-console": "",
          "sprint-map": "",
          "uptime-ribbon": "",
          "trace-budget": "",
          "focus-hour": "Short break",
          login: "GitHub",
          "split-hero": "glass",
          appearance: "aurora",
          command: "Commands",
          seal: "Decline",
          "handoff-board": "Review notes",
          studio: "",
          proof: "Next",
          vault: "Create read token",
          "session-ledger": "Sign out",
          "consent-receipt": "Save preferences",
          "purchase-order": "Forward for approval",
          logs: "ERROR",
          "revision-layers": "Original",
          notifications: "Pause",
          "diya-dock": "Trace",
          "prompt-kolam": "Review",
          "decision-poll": "Ship",
          "region-switch": "Mumbai",
          "role-matrix": "",
          "margin-notes": "Remove",
          pricing: "Monthly",
          "invoice-builder": "Add line",
          onboarding: "",
          "invite-batch": "",
          "type-proof": "",
          otp: "",
          "bawdi-chat": "Context",
          resonance: "Start listening",
          "chapter-deck": "1",
          "currency-ledger": "Swap",
          paywall: "License details",
          "outline-map": "↓",
          "pulse-sequencer": "1",
        }
        const input = el.querySelector(
          "input[type=range],input[type=color],input[type=checkbox]:not([disabled])",
        )
        const field = el.querySelector(
          "textarea, input[type=search],input:not([type]),input[type=text]",
        )
        const before = el.innerHTML
        const change = (field, v) => {
          Object.getOwnPropertyDescriptor(
            Object.getPrototypeOf(field),
            "value",
          ).set.call(field, v)
          field.dispatchEvent(new Event("input", { bubbles: true }))
          field.dispatchEvent(new Event("change", { bubbles: true }))
        }
        if (special[name]) {
          const b = choose(special[name])
          if (!b) return "missing control"
          b.click()
        } else if (name === "role-matrix") {
          input.click()
        } else if (input?.type === "range") {
          change(
            input,
            String(+input.value === +input.max ? +input.min : +input.max),
          )
        } else if (input?.type === "color") {
          change(input, "#cc8800")
        } else if (field) {
          change(field, name === "otp" ? "123456" : "hello@example.com")
        } else if (el.querySelector("summary"))
          el.querySelector("summary").click()
        else if (input?.type === "checkbox") input.click()
        else {
          const b =
            buttons.find((x) => x.getAttribute("aria-pressed") === "false") ||
            buttons[0]
          if (!b) return "no action"
          b.click()
        }
        await raf()
        await raf()
        return before === el.innerHTML ? "no change" : null
      }, item.name)
      if (failure) {
        console.log(item.name, failure)
        errors.push(item.name)
      }
    }
    assert.deepEqual(errors, [])
    console.log(items.length, "interactive checks passed")
  } finally {
    await browser.close()
  }
})()
