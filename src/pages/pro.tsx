import { useLocation } from "react-router-dom"
import CollectionStudio from "./collection-studio"
import { LightInstruments } from "../instruments/light-instruments"
import { useEffect, useState } from "react"
import blocks from "../pro.json"

type Account = {
  signedIn: boolean
  loginEnabled: boolean
  pro: boolean
  india: boolean
  price: string
  enabled: boolean
  sandbox?: boolean
  hasToken: boolean
}
const action =
  "inline-flex rounded-lg bg-foreground px-4 py-2.5 text-sm font-semibold text-background hover:opacity-85"
export default function Pro() {
  const route = useLocation()
  const [account, set] = useState<Account>()
  const [token, show] = useState("")
  const [error, warn] = useState("")

  const returned = new URLSearchParams(location.search).get("paid") === "1"
  const [cycle, recheck] = useState(0)
  const [checking, check] = useState(true)
  const [busy, wait] = useState(false)
  const [tokenError, tokenWarn] = useState("")
  const [updating, lock] = useState(false)
  useEffect(() => {
    let stop = false,
      timer: number | undefined
    async function load(n = 0) {
      try {
        const r = await fetch("/api/me", {
          cache: "no-store",
          signal: AbortSignal.timeout(15000),
        })
        if (!r.ok) throw Error()
        const data: Account = await r.json()
        if (typeof data.signedIn !== "boolean") throw Error()
        if (stop) return
        set(data)
        if (returned && data.signedIn && !data.pro && n < 5) {
          timer = window.setTimeout(() => load(n + 1), 2500 + n * 1000)
          return
        }
      } catch {
        if (!stop)
          warn(
            "Account access is unavailable. Your purchase status could not be checked.",
          )
      }
      if (!stop) check(false)
    }
    check(true)
    warn("")
    load()
    const restore = (e: PageTransitionEvent) => {
      if (e.persisted) {
        wait(false)
        recheck((x) => x + 1)
      }
    }
    window.addEventListener("pageshow", restore)
    return () => {
      stop = true
      clearTimeout(timer)
      window.removeEventListener("pageshow", restore)
    }
  }, [cycle, returned])
  async function checkout() {
    if (busy || checking || returned) return
    wait(true)
    warn("")
    try {
      const r = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          Accept: "application/json",
          "X-Glaze-Offer": account?.india
            ? "INR2199"
            : "USD" + account?.price.slice(1),
        },
        signal: AbortSignal.timeout(25000),
      })
      if (!r.ok) throw Error()
      const data = await r.json()
      if (data.pro) {
        wait(false)
        recheck((x) => x + 1)
        return
      }
      if (!data.url) throw Error()
      location.assign(data.url)
    } catch {
      warn("Checkout could not open. Check your account before trying again.")
      wait(false)
    }
  }
  async function rotate(revoke: boolean) {
    if (updating) return
    lock(true)
    try {
      const r = await fetch("/api/token" + (revoke ? "?revoke" : ""), {
        method: "POST",
      })
      if (!r.ok) throw Error()
      const { token } = await r.json()
      show(token || "")
      set((a) => a && { ...a, hasToken: !!token })
      tokenWarn("")
    } catch {
      show("")
      tokenWarn("Token update failed. Check your account and retry.")
    } finally {
      lock(false)
    }
  }
  return (
    <div className="frame pro-page">
      <section id="pro-account" className="intro scroll-mt-24">
        <div>
          <h1>Glaze Pro</h1>
          <p>
            {blocks.length} React blocks and three Next.js starters. Preview
            every state, then install the source with the CLI or your editor.
          </p>
        </div>
        <div className="buy">
          <div className="flex items-baseline gap-3 flex-wrap">
            <span className="price">
              {account?.india ? "₹2,199" : account?.price || "$99"}
            </span>
            <span className="text-sm text-muted-foreground">
              Lifetime access
            </span>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-4">
            {account?.signedIn ? (
              <>
                {account.pro ? (
                  <a className={action} href="#starters">
                    Download starters
                  </a>
                ) : returned ? null : account.enabled ? (
                  <button
                    className={action}
                    disabled={busy || checking || !!error}
                    onClick={checkout}
                  >
                    {busy
                      ? "Opening Polar…"
                      : account.sandbox
                        ? "Test Polar checkout"
                        : "Unlock Pro with Polar"}
                  </button>
                ) : (
                  <span>Checkout is currently closed</span>
                )}
                <form method="post" action="/api/logout">
                  <button className="text-sm underline">Sign out</button>
                </form>
              </>
            ) : account?.loginEnabled ? (
              <a className={action} href="/api/login">
                Continue with GitHub
              </a>
            ) : (
              <a className={action} href="#collection">
                Explore all blocks
              </a>
            )}
            <a
              className="text-sm underline underline-offset-4"
              href="#starters"
            >
              Preview apps
            </a>
          </div>
          <div
            className="mt-4 max-w-md text-sm text-muted-foreground"
            role="status"
          >
            {error ||
              (!account
                ? "Checking account…"
                : account.pro
                  ? "Pro is active. Your downloads are ready."
                  : account.signedIn
                    ? returned
                      ? checking
                        ? "Confirming your payment with Polar…"
                        : "Payment is still unconfirmed. Check your Polar receipt before purchasing again."
                      : "Your first three blocks are free. Polar calculates applicable taxes at checkout."
                    : account.loginEnabled
                      ? "Sign in for three free blocks or buy Pro. We use your verified GitHub email for account access."
                      : "Preview only. Checkout is closed.")}
            {!checking &&
              (error || (returned && account?.signedIn && !account.pro)) && (
                <button
                  className="ml-2 underline"
                  onClick={() => recheck((x) => x + 1)}
                >
                  Check again
                </button>
              )}
          </div>
        </div>
      </section>
      <section className="pb-16">
        <nav className="pro-jump" aria-label="Pro sections">
          <a href="#starters">Starter apps</a>
          <a href="#collection">Block library</a>
          <a href="#instruments">Free instruments</a>
          {account?.signedIn && <a href="#registry">Registry</a>}
        </nav>
        <section className="mb-16 scroll-mt-24" id="starters">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <h2 className="font-display text-2xl">Starter apps</h2>
            <span className="font-mono text-xs text-muted-foreground">
              Next.js
            </span>
          </div>
          <div className="grid gap-5 lg:grid-cols-3">
            {[
              [
                "saas",
                "Meridian",
                "SaaS Starter",
                "Plan releases, track progress and manage a Polar upgrade.",
              ],
              [
                "docs",
                "Folio",
                "Dev Docs",
                "Search guides and experiment with live material recipes.",
              ],
              [
                "starter",
                "Diya",
                "AI Workspace",
                "Tune model settings and keep the conversation in view.",
              ],
            ].map(([slug, title, category, summary]) => (
              <article
                key={slug}
                className="overflow-hidden rounded-xl border bg-card flex flex-col"
              >
                <a
                  href={"/demos/" + slug + "/"}
                  aria-label={"Preview " + title}
                  className="block overflow-hidden"
                >
                  <img
                    src={"/demos/" + slug + "/cover.jpg"}
                    alt=""
                    width={1200}
                    height={810}
                    className="w-full motion-safe:transition-transform motion-safe:duration-500 hover:scale-105"
                  />
                </a>
                <div className="grid gap-3 p-6 grow">
                  <small className="text-muted-foreground font-mono uppercase tracking-widest">
                    {category}
                  </small>
                  <h3 className="text-xl font-display">{title}</h3>
                  <p className="text-muted-foreground text-sm">{summary}</p>
                  <div className="flex flex-wrap gap-4 items-center mt-3">
                    <a className={action} href={"/demos/" + slug + "/"}>
                      Open demo →
                    </a>
                    {account?.pro && (
                      <a
                        download
                        href={"/api/" + slug + ".zip"}
                        className="text-sm underline"
                      >
                        Download ZIP
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
        <CollectionStudio
          key={route.key}
          signedIn={!!account?.signedIn}
          pro={!!account?.pro}
        />
        <div className="mt-16" />
        <h2 id="instruments" className="scroll-mt-24 font-display text-2xl">
          Free light instruments
        </h2>
        <p className="my-5 text-sm text-muted-foreground">
          Drag the sliders or press the terraces. All three ship in one file.
        </p>
        <LightInstruments />
        <div className="mb-16 mt-5 overflow-auto">
          <code>
            npx shadcn@latest add https://glazeui.xyz/r/light-instruments.json
          </code>
        </div>
        {account?.signedIn && (
          <div
            id="registry"
            className="scroll-mt-24 mt-6 rounded-xl bg-white/5 p-5"
          >
            <h3>Private registry</h3>
            {tokenError && <p role="alert">{tokenError}</p>}
            <p className="my-3 text-sm">
              Save your token as GLAZE_TOKEN. It appears once. Replacing it
              invalidates the old token.
            </p>
            <button
              className={action}
              disabled={updating}
              onClick={() => rotate(false)}
            >
              {account.hasToken ? "Replace" : "Create"} token
            </button>{" "}
            {account.hasToken && (
              <button
                className="ml-4"
                disabled={updating}
                onClick={() => rotate(true)}
              >
                Revoke
              </button>
            )}
            {token && (
              <pre className="my-4 whitespace-pre-wrap break-all">{token}</pre>
            )}
            <p className="my-4">
              Add this entry to registries in components.json
            </p>
            <code className="break-all">
              {
                '"@glaze": {"url":"https://glazeui.xyz/api/r/{name}.json","headers":{"Authorization":"Bearer ${GLAZE_TOKEN}"}}'
              }
            </code>
            <pre className="mt-4 overflow-auto">
              npx shadcn@latest add @glaze/yantra
            </pre>
          </div>
        )}
        <p className="mt-10 text-sm text-muted-foreground">
          One purchase includes all 100 blocks and three starter apps.
        </p>
        <a
          href="https://sumitsharma.pro"
          className="mt-4 inline-block underline"
        >
          Custom setup from $1,500
        </a>
      </section>
    </div>
  )
}
