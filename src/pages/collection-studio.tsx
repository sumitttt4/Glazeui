import { useState, useEffect, useRef, useMemo } from "react"
import blocks from "../collection.json"
import demos, { type PreviewProps } from "../generated/live.js"
import "./collection-studio.css"
const boundaries = [
  0, 8, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100,
]
const categories = [
  "Agents",
  "Editorial",
  "Identity",
  "Operations",
  "Light",
  "Shipping",
  "Teams",
  "Economics",
  "Writing",
  "Audio",
  "Analytics",
  "Access",
  "Commerce",
  "Design",
  "Observatory",
  "Planning",
  "Reliability",
  "Knowledge",
  "Preferences",
]
const states = [
  "ready",
  "loading",
  "empty",
  "error",
  "success",
  "disabled",
] as const
const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 520))
function initial() {
  const name = new URLSearchParams(location.search).get("block")
  const i = blocks.findIndex((x) => x.name === name)
  return i === -1 ? 75 : i
}
function demoProps(failure: React.RefObject<boolean>, used: () => void) {
  async function request() {
    const reject = failure.current
    if (reject) {
      failure.current = false
      used()
    }
    await wait()
    if (reject) throw Error("Simulated failure")
  }
  return {
    shortcutScope: ".collection-lab",
    onAction: request,
    async respond(_input: string, model: string) {
      await request()
      return (
        model +
        " · The audit found two changes for this release. Check focus contrast and review the new motion settings. [1] [2]"
      )
    },
    async listen(emit: (line: string) => void) {
      await request()
      const lines = [
        "The light settles",
        "The light settles on the steps.",
        "The water is still.",
      ]
      let i = 0
      emit(lines[i++])
      const timer = setInterval(() => {
        emit(lines[i++ % lines.length])
      }, 1800)
      return () => clearInterval(timer)
    },
    subscribe(emit: (line: string) => void) {
      let i = 0
      const timer = setInterval(
        () =>
          emit(
            [
              "INFO Resolving assets",
              "INFO Building client",
              "INFO Preview deployed",
              "INFO Checking health",
            ][i++ % 4],
          ),
        2200,
      )
      return () => clearInterval(timer)
    },
    async issue() {
      await request()
      const id = crypto.randomUUID().slice(0, 8)
      return { id, secret: "demo_only_" + id }
    },
    revoke: request,
  }
}
export default function CollectionStudio({
  signedIn,
  pro,
}: {
  signedIn: boolean
  pro: boolean
}) {
  const [index, pick] = useState(initial)
  const [filter, filterBy] = useState(-1)
  const [search, query] = useState("")
  const [phase, setPhase] = useState<PreviewProps["state"]>("ready")
  const [material, finish] = useState("frost")
  const [version, reload] = useState(0)
  const [failed, fail] = useState(false)
  const failure = useRef(false)
  const [copied, copy] = useState("")
  const [phone, narrow] = useState(false)
  const panel = useRef<HTMLElement>(null)
  const active = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const props = useMemo(() => demoProps(failure, () => fail(false)), [])
  const entries = blocks
    .map((b, i) => ({
      ...b,
      i,
      group: categories[boundaries.findIndex((n) => n > i) - 1],
    }))
    .filter(
      (x) =>
        (filter < 0 || x.group === categories[filter]) &&
        [x.name, x.title, x.hint, x.group]
          .join(" ")
          .toLowerCase()
          .includes(search.toLowerCase().trim()),
    )
  const cursor = entries.findIndex((x) => x.i === index)
  const item = blocks[index],
    Live = demos[item.name]
  const canDownload = pro || (signedIn && index < 3)
  function reset() {
    setPhase("ready")
    reload((x) => x + 1)
    failure.current = false
    fail(false)
    copy("")
  }
  function choose(i: number) {
    pick(i)
    reset()
    const u = new URL(location.href)
    u.searchParams.set("block", blocks[i].name)
    history.replaceState(history.state, "", u)
  }
  useEffect(() => {
    if (new URLSearchParams(location.search).has("block"))
      panel.current?.scrollIntoView({ block: "start" })
  }, [])
  useEffect(() => {
    const el = active.current,
      box = list.current
    if (el && box)
      box.scrollTop = el.offsetTop - box.clientHeight / 2 + el.clientHeight / 2
  }, [index, filter, search])
  async function clipboard(key: string, text: string) {
    try {
      await navigator.clipboard.writeText(text)
      copy(key)
    } catch {
      copy(text)
    }
  }
  function next(shift: number) {
    if (entries.length)
      choose(
        entries[
          cursor < 0
            ? shift > 0
              ? 0
              : entries.length - 1
            : (cursor + shift + entries.length) % entries.length
        ].i,
      )
  }
  return (
    <section
      id="collection" className="collection-lab"
      aria-label="Interactive block library"
      ref={panel}
    >
      <div className="lab-title">
        <div>
          <p>GLAZE PRO　/　LIVE COLLECTION</p>
          <h2>Explore {blocks.length} blocks</h2>
        </div>
        <span>76–100　New studies</span>
      </div>
      <div className="lab-body">
        <aside>
          <input
            aria-label="Find a block"
            placeholder="Search all blocks…"
            type="search"
            value={search}
            onChange={(e) => query(e.target.value)}
          />
          <select
            aria-label="Category"
            value={filter}
            onChange={(e) => filterBy(+e.target.value)}
          >
            <option value={-1}>All categories</option>
            {categories.map((x, i) => (
              <option key={x} value={i}>
                {x}
              </option>
            ))}
          </select>
          <div className="lab-list" ref={list}>
            {entries.map((x) => (
              <button
                ref={x.i === index ? active : null}
                key={x.name}
                aria-current={x.i === index ? "true" : undefined}
                onClick={() => choose(x.i)}
                data-block={x.name}
              >
                <span>{String(x.i + 1).padStart(2, "0")}</span>
                {x.title}
              </button>
            ))}
            {!entries.length && (
              <button
                onClick={() => {
                  filterBy(-1)
                  query("")
                }}
              >
                No matches · Clear filters
              </button>
            )}
          </div>
          <small aria-live="polite">{entries.length} matching blocks</small>
        </aside>
        <div className="lab-main">
          <div className="lab-tools">
            <b>
              {String(index + 1).padStart(2, "0")}　/　{item.title}
            </b>
            <div>
              <button
                disabled={!entries.length}
                aria-label="Previous block"
                onClick={() => next(-1)}
              >
                ←
              </button>
              <button
                aria-label="Next block"
                disabled={!entries.length}
                onClick={() => next(1)}
              >
                →
              </button>
            </div>
          </div>
          <p>{item.hint}</p>
          <div className="lab-tools" aria-label="Preview state">
            {states.map((x) => (
              <button
                key={x}
                aria-pressed={x === phase}
                data-state={x}
                onClick={() => {
                  reset()
                  setPhase(x)
                }}
              >
                {x}
              </button>
            ))}
          </div>
          <div className="lab-stage" data-finish={material}>
            <div
              data-material={material}
              style={{ width: "100%", maxWidth: phone ? 350 : 770 }}
            >
              <Live
                key={item.name + version}
                state={phase}
                onRetry={reset}
                items={
                  item.name === "vault"
                    ? ["cli-01", "ci-02"]
                    : item.name === "logs"
                      ? [
                          "INFO Starting build",
                          "ERROR Cold cache",
                          "INFO Recovered",
                        ]
                      : undefined
                }
                {...props}
              />
            </div>
          </div>
          <div className="lab-tools">
            <select
              aria-label="Material"
              value={material}
              onChange={(e) => finish(e.target.value)}
            >
              {["solid", "glass", "frost", "aurora"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <button aria-pressed={phone} onClick={() => narrow(!phone)}>
              Mobile
            </button>
            <button onClick={reset}>Reset</button>
            {[
              "diya-dock",
              "bawdi-chat",
              "resonance",
              "seal",
              "pricing",
              "login",
              "otp",
              "onboarding",
              "vault",
              "paywall",
              "purchase-order",
              "invoice-builder",
              "session-ledger",
              "invite-batch",
              "retention-rule",
              "role-matrix",
              "consent-receipt",
              "handoff-board",
              "decision-poll",
              "capacity-roster",
              "region-switch",
              "rollout-wave",
              "quiet-hours",
              "revision-layers",
              "outline-map",
              "appearance",
              "prompt-kolam",
              "margin-notes",
              "credit-allocation",
              "wave-trim",
              "chapter-deck",
              "sprint-map",
              "scope-balance",
              "review-queue",
              "launch-sequence",
              "maintenance-window",
              "feedback-rail",
              "digest-rules",
              "shortcut-keys",
            ].includes(item.name) && (
              <button
                disabled={phase !== "ready"}
                aria-pressed={failed}
                onClick={() => {
                  failure.current = !failed
                  fail(!failed)
                }}
              >
                Fail next request
              </button>
            )}
          </div>
          <p className="lab-note">
            Sandbox · Sample data and simulated services. No account changes,
            recordings or payments.
          </p>
          <div className="lab-tools lab-actions">
            <button
              onClick={() =>
                clipboard(
                  "link",
                  location.origin + location.pathname + "?block=" + item.name,
                )
              }
            >
              {copied === "link" ? "Link copied" : "Copy link"}
            </button>
            {canDownload ? (
              <>
                <button
                  onClick={() =>
                    clipboard(
                      "cli",
                      "npx shadcn@latest add @glaze/" + item.name,
                    )
                  }
                >
                  {copied === "cli" ? "Copied" : "Copy CLI"}
                </button>
                <a download href={"/api/r/" + item.name + ".json"}>
                  Download JSON ↓
                </a>
              </>
            ) : (
              <a href="#pro-account">
                {index < 3 ? "Free with GitHub" : "Unlock with Pro"} ↗
              </a>
            )}
          </div>
          {copied.length > 5 && <code>{copied}</code>}
        </div>
      </div>
    </section>
  )
}
