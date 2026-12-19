import * as React from "react"
import { Alert02Icon, ArrowRight01Icon, GitBranchIcon, PlayIcon, RefreshIcon, Shield01Icon, Tick02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"

import { cn } from "@/lib/utils"
import { AnimatedNumber } from "@/components/ui/animated-number"
import { Avatar, AvatarFallback, AvatarGroup } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { StreamingText } from "@/components/ui/streaming-text"

type IconProps = { className?: string }
const icon = (svg: IconSvgElement) =>
  function Icon({ className }: IconProps) {
    return <HugeiconsIcon icon={svg} strokeWidth={1.8} className={cn("size-4", className)} aria-hidden />
  }
const AlertIcon = icon(Alert02Icon)
const ArrowIcon = icon(ArrowRight01Icon)
const BranchIcon = icon(GitBranchIcon)
const PlayGlyph = icon(PlayIcon)
const RetryIcon = icon(RefreshIcon)
const ShieldIcon = icon(Shield01Icon)
const TickIcon = icon(Tick02Icon)

/**
 * Agent run: one run, told as it happened. Each step on the timeline carries its evidence (the
 * latency jump it found, the deploy that caused it, the two lines it changed, the tests it ran),
 * so you can check the agent's reasoning without opening anything. The one call it won't make on
 * its own waits on the timeline, in the only colour on the screen; the result sits beside it.
 *
 * `loading` while the run is fetched, `empty` before a first run (with a task box to start one),
 * `error` a failing test with a retry. Everything is made up at the top of the file; timers stand
 * in for your agent.
 */

type BlockState = "ready" | "loading" | "empty" | "error"
type Phase = "waiting" | "opening" | "opened" | "denied"

const YOU = { name: "Maya Lin", initials: "ML" }
const REVIEWERS = [{ name: "Jon Park", initials: "JP" }, { name: "Ana Ruiz", initials: "AR" }, { name: "Theo Grant", initials: "TG" }]
const FINDING = "A 30-item cart made 30 tax calls, one per item. cart@771 moved the lookup inside the loop. Grouping items by region brings it down to one call per region, so p95 is back near where it was before the deploy."
const K = { maximumFractionDigits: 1 } as const
const USD = { style: "currency", currency: "USD" } as const

const RUN = { id: "1,284", agent: "ops-agent", model: "claude-sonnet", task: "Find why checkout p95 regressed last week and open a fix" }

/** Daily p95 for /checkout, in ms: flat, then the jump on day 9. */
const P95 = [408, 415, 402, 419, 411, 406, 417, 412, 409, 968, 955, 971, 960, 964]
const DEPLOYS = [
  { id: "web@4812", at: "13:40" },
  { id: "web@4813", at: "13:58" },
  { id: "cart@771", at: "14:02", culprit: true },
]
const DIFF = [
  { t: "-", s: "const rates = await Promise.all(items.map((i) => tax.rate(i.region)))" },
  { t: "+", s: "const regions = [...new Set(items.map((i) => i.region))]" },
  { t: "+", s: "const rates = await tax.rates(regions)" },
]

function usePreviewState(): BlockState {
  const v = new URLSearchParams(window.location.search).get("state")
  return v === "loading" || v === "empty" || v === "error" ? v : "ready"
}

/** Seconds since mount, for the "waiting for you" clock. */
function useTicker(running: boolean) {
  const [s, setS] = React.useState(14)
  React.useEffect(() => {
    if (!running) return
    const t = window.setInterval(() => setS((x) => x + 1), 1000)
    return () => window.clearInterval(t)
  }, [running])
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`
}

export function AgentRun({ state = "ready" }: { state?: BlockState }) {
  const [phase, setPhase] = React.useState<Phase>("waiting")
  const [failed, setFailed] = React.useState(state === "error")
  const [retrying, setRetrying] = React.useState(false)
  const [started, setStarted] = React.useState(false)
  React.useEffect(() => { setPhase("waiting"); setFailed(state === "error"); setRetrying(false); setStarted(false) }, [state])

  const waited = useTicker(!failed && phase === "waiting" && state === "ready")

  if (state === "loading") return <Shell><Loading /></Shell>
  if (state === "empty" && !started) return <Shell><Start onStart={() => setStarted(true)} /></Shell>

  const approve = () => { setPhase("opening"); window.setTimeout(() => setPhase("opened"), 1100) }
  const retry = () => { setRetrying(true); window.setTimeout(() => { setRetrying(false); setFailed(false) }, 1200) }

  const status = failed ? (retrying ? "Retrying" : "Failed") : phase === "waiting" ? "Waiting for you" : phase === "opening" ? "Running" : phase === "denied" ? "Stopped" : "Done"
  const progress = failed ? 3.5 : phase === "waiting" ? 4 : phase === "opening" ? 4.5 : 5

  return (
    <Shell>
      <header className="relative px-6 pt-5 pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <Avatar size="sm" className="rounded-md after:rounded-md"><AvatarFallback className="rounded-md bg-foreground text-[10px] font-semibold text-background">OA</AvatarFallback></Avatar>
            <span className="font-medium text-foreground">{RUN.agent}</span>
            <span aria-hidden>·</span>
            <span>Run {RUN.id}</span>
          </p>
          <StatusPill status={status} waited={waited} />
        </div>
        <h1 className="mt-4 max-w-2xl text-xl font-semibold tracking-tight text-balance sm:text-[22px]">{RUN.task}</h1>
        <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[11.5px] text-muted-foreground">
          <span>{RUN.model}</span><span aria-hidden>·</span>
          <span><AnimatedNumber value={phase === "opened" ? 19.6 : 18.2} format={K} />k tokens</span><span aria-hidden>·</span>
          <AnimatedNumber value={phase === "opened" ? 0.38 : 0.31} format={USD} /><span aria-hidden>·</span>
          <span>2m <AnimatedNumber value={phase === "opened" ? 41 : 12} />s</span>
        </p>
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-border">
          <div className={cn("h-full transition-[width] duration-700", failed ? "bg-destructive" : "bg-foreground")} style={{ width: `${(progress / 5) * 100}%` }} />
        </div>
      </header>

      <div className="grid gap-px bg-border lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <section aria-label="Timeline" className="bg-card px-6 py-6">
          <ol className="relative">
            <Item at="0:04" title="Searched traces for /checkout" note="1,204 traces over 14 days">
              <Spark />
            </Item>
            <Item at="0:31" title="Read the deploys around the jump" note="Three deploys between 13:40 and 14:02">
              <div className="flex flex-wrap gap-1.5">
                {DEPLOYS.map((d) => (
                  <span key={d.id} className={cn("inline-flex items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-[11px]", d.culprit ? "border-foreground/40 text-foreground" : "border-border text-muted-foreground")}>
                    {d.id}<span className="opacity-60">{d.at}</span>
                  </span>
                ))}
                <span className="self-center text-xs text-muted-foreground">cart@771 lines up with the jump</span>
              </div>
            </Item>
            <Item at="1:12" title="Edited src/cart/totals.ts" note="One tax call per region, not per item">
              <pre className="overflow-x-auto rounded-lg border border-border font-mono text-[11.5px] leading-[1.7]">
                {DIFF.map((l, i) => (
                  <div key={i} className={cn("flex gap-3 px-3", l.t === "+" ? "bg-emerald-500/[.07]" : "bg-rose-500/[.07] text-muted-foreground")}>
                    <span aria-hidden className={l.t === "+" ? "text-emerald-700 dark:text-emerald-400" : "text-rose-700 dark:text-rose-400"}>{l.t}</span>
                    <span className="sr-only">{l.t === "+" ? "Added: " : "Removed: "}</span>
                    <span className="whitespace-pre">{l.s}</span>
                  </div>
                ))}
              </pre>
            </Item>
            {failed ? (
              <Item at="1:58" title="Ran the checkout tests" note={retrying ? "Running again with the failing test in view…" : "1 of 42 failed"} mark={retrying ? "running" : "error"}>
                {!retrying && (
                  <div className="rounded-lg border border-destructive/30 p-3 text-[12.5px]">
                    <p className="font-mono text-[11.5px]">totals › applies regional tax</p>
                    <p className="mt-1 text-muted-foreground">Expected <span className="font-mono text-foreground">18.40</span>, got <span className="font-mono text-foreground">18.04</span>. Carts that mix regions round once instead of per line.</p>
                    <Button size="sm" variant="outline" className="mt-3" onClick={retry}><RetryIcon className="size-3.5" />Let the agent fix it</Button>
                  </div>
                )}
              </Item>
            ) : (
              <Item at="1:58" title="Ran the checkout tests" note="42 passed in 6.1s" />
            )}
            {!failed && (
              phase === "waiting" ? (
                <Item at="2:12" title="Wants to open a pull request" mark="waiting" last>
                  <div className="rounded-xl border border-border bg-background p-4 shadow-xs [--primary-foreground:var(--background)] [--primary:var(--foreground)] dark:bg-muted/30">
                    <p className="flex items-center gap-2 text-[13px] font-medium"><ShieldIcon className="size-4" />This writes outside the workspace</p>
                    <p className="mt-1 text-[12.5px] text-muted-foreground">The agent has stopped here. Nothing is sent until you choose.</p>
                    <pre className="mt-3 overflow-x-auto rounded-md border border-border bg-muted/50 px-3 py-2 font-mono text-[11.5px] text-muted-foreground">github.pulls.create  repo=acme/web  head=agent/checkout-tax</pre>
                    <div className="mt-3 flex gap-2">
                      <Button size="sm" onClick={approve}>Approve</Button>
                      <Button size="sm" variant="outline" onClick={() => setPhase("denied")}>Deny</Button>
                    </div>
                  </div>
                </Item>
              ) : phase === "denied" ? (
                <Item at="2:20" title="You denied the pull request" note="The fix stays on agent/checkout-tax. Nothing left the workspace." mark="stopped" last>
                  <Button size="sm" variant="ghost" className="-ml-2" onClick={() => setPhase("waiting")}>Undo</Button>
                </Item>
              ) : (
                <>
                  <Item at="2:31" title="Opened pull request #2318" note="Approved by you" mark={phase === "opening" ? "running" : "done"} last={phase === "opening"} />
                  {phase === "opened" && <Item at="2:41" title="Asked the payments team to review" note="Run finished" last />}
                </>
              )
            )}
          </ol>
        </section>

        <section aria-label="Result" className="bg-card flex flex-col gap-6 px-6 py-6">
          <div>
            <p className="text-xs text-muted-foreground">Checkout p95, replayed traces</p>
            <div className="mt-3 space-y-2.5">
              <Bar label="Before" value={968} max={968} />
              <Bar label="After" value={failed ? null : 431} max={968} strong />
            </div>
            {!failed && <p className="mt-3 text-[13px]"><span className="font-semibold"><AnimatedNumber value={55} />% faster</span> <span className="text-muted-foreground">at p95, on the same traces.</span></p>}
            {failed && <p className="mt-3 text-[13px] text-muted-foreground">The agent measures the fix once every test passes.</p>}
          </div>

          {!failed && (
            <div className="border-t border-border pt-5">
              <p className="flex items-center gap-2 text-xs text-muted-foreground"><Avatar size="sm" className="size-4 rounded-[5px] after:rounded-[5px]"><AvatarFallback className="rounded-[5px] bg-foreground text-[8px] font-semibold text-background">OA</AvatarFallback></Avatar>What it found</p>
              <StreamingText text={FINDING} speed={22} caret={false} className="mt-2 text-[13.5px] leading-relaxed text-pretty" />
            </div>
          )}

          <div className="mt-auto">
            {phase === "opened" && !failed ? (
              <div className="animate-in fade-in slide-in-from-bottom-1 rounded-xl border border-border p-4">
                <p className="flex items-center gap-2 text-xs text-muted-foreground"><BranchIcon className="size-3.5" />acme/web <span aria-hidden>·</span> #2318</p>
                <p className="mt-1.5 text-[14px] font-medium">Batch tax lookups by region</p>
                <p className="mt-2 flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">agent/checkout-tax <ArrowIcon className="size-3" /> main</p>
                <div className="mt-3 flex items-center justify-between gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-2"><Person {...YOU} />Approved by you</span>
                  <span className="flex items-center gap-2">Review
                    <AvatarGroup className="-space-x-1">{REVIEWERS.map((p) => <Person key={p.name} {...p} />)}</AvatarGroup>
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-xs">
                  <span className="flex items-center gap-1.5"><TickIcon className="size-3.5" />42 checks passed</span>
                  <span className="font-mono"><span className="text-emerald-700 dark:text-emerald-400">+2</span> <span className="text-rose-700 dark:text-rose-400">−1</span></span>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-border p-4 text-[13px] text-muted-foreground">
                {failed ? "No pull request yet: a test is failing." : phase === "denied" ? "No pull request. The branch is kept if you change your mind." : phase === "opening" ? <span className="flex items-center gap-2"><Spinner className="size-3.5" />Opening the pull request…</span> : "The pull request appears here once you approve."}
              </div>
            )}
          </div>
        </section>
      </div>
    </Shell>
  )
}

type Mark = "done" | "running" | "waiting" | "error" | "stopped"

/** One step on the rail: when, what, what it found, and the evidence under it. */
function Item({ at, title, note, mark = "done", last, children }: { at: string; title: string; note?: string; mark?: Mark; last?: boolean; children?: React.ReactNode }) {
  return (
    <li className="animate-in fade-in relative grid grid-cols-[2.5rem_1.25rem_minmax(0,1fr)] gap-x-3 pb-6 last:pb-0">
      <span className="pt-0.5 font-mono text-[11px] text-muted-foreground tabular-nums">{at}</span>
      <span className="relative flex justify-center">
        {!last && <span aria-hidden className="absolute top-5 -bottom-6 w-px bg-border" />}
        <Node mark={mark} />
      </span>
      <div className="min-w-0">
        <p className="text-[13.5px] font-medium">{title}</p>
        {note && <p className="mt-0.5 text-[12.5px] text-muted-foreground">{note}</p>}
        {children && <div className="mt-3">{children}</div>}
      </div>
    </li>
  )
}

function Node({ mark }: { mark: Mark }) {
  const label = { done: "Done", running: "Running", waiting: "Waiting for you", error: "Failed", stopped: "Stopped" }[mark]
  return (
    <span role="img" aria-label={label} className="relative mt-0.5 grid size-4 place-items-center">
      {mark === "done" && <span className="grid size-4 place-items-center rounded-full bg-foreground text-background"><TickIcon className="size-2.5" /></span>}
      {mark === "running" && <Spinner className="size-4 text-primary" />}
      {mark === "waiting" && (
        <>
          <span className="absolute inset-0 animate-ping rounded-full border border-foreground/40 motion-reduce:animate-none" />
          <span className="grid size-4 place-items-center rounded-full border-[1.5px] border-foreground"><span className="size-1.5 rounded-full bg-foreground" /></span>
        </>
      )}
      {mark === "error" && <span className="grid size-4 place-items-center rounded-full bg-destructive text-white"><span className="text-[10px] leading-none font-bold">!</span></span>}
      {mark === "stopped" && <span className="size-3 rounded-[3px] border-2 border-muted-foreground" />}
    </span>
  )
}

/** p95 over 14 days: grey while flat, ink from the jump on. */
function Spark() {
  const w = 280, h = 44, max = 1000
  const pts = P95.map((v, i) => [(i / (P95.length - 1)) * w, h - (v / max) * (h - 6) - 3] as const)
  const jump = P95.findIndex((v, i) => i > 0 && v > P95[i - 1] * 1.5)
  const path = (from: number, to: number) => pts.slice(from, to + 1).map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join("")
  return (
    <figure className="rounded-lg border border-border px-3 pt-2.5 pb-2">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-2 text-[11px] text-muted-foreground">
        <span>p95 /checkout · 14 days</span>
        <span className="font-mono text-foreground">412 → 968ms</span>
      </figcaption>
      <div className="relative">
      <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="mt-1.5 h-11 w-full overflow-visible" role="img" aria-label="p95 flat near 410ms, then jumping to about 965ms on Tuesday at 14:02">
        <path d={path(0, jump - 1)} fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" className="text-muted-foreground/50" />
        <path d={path(jump - 1, P95.length - 1)} fill="none" stroke="currentColor" strokeWidth="1.75" vectorEffect="non-scaling-stroke" className="text-foreground" />
        <line x1={pts[jump][0]} x2={pts[jump][0]} y1={h} y2={pts[jump][1] + 4} stroke="currentColor" strokeDasharray="2 2" vectorEffect="non-scaling-stroke" className="text-border" />
      </svg>
      <span aria-hidden className="absolute size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground ring-2 ring-card" style={{ left: `${(pts[jump][0] / w) * 100}%`, top: `calc(0.375rem + ${(pts[jump][1] / h) * 2.75}rem)` }} />
      </div>
      <p className="mt-1 text-[11px] text-muted-foreground">Jumped Tue 14:02</p>
    </figure>
  )
}

function Bar({ label, value, max, strong }: { label: string; value: number | null; max: number; strong?: boolean }) {
  return (
    <div className="grid grid-cols-[3.25rem_minmax(0,1fr)_3.5rem] items-center gap-3 text-[12.5px]">
      <span className="text-muted-foreground">{label}</span>
      <span className="h-2 overflow-hidden rounded-full bg-muted">
        {value !== null && <span className={cn("block h-full rounded-full transition-[width] duration-700", strong ? "bg-foreground" : "bg-foreground/25")} style={{ width: `${(value / max) * 100}%` }} />}
      </span>
      <span className="text-right font-mono text-[12px] tabular-nums">{value === null ? "—" : <><AnimatedNumber value={value} />ms</>}</span>
    </div>
  )
}

function StatusPill({ status, waited }: { status: string; waited: string }) {
  const tone = status === "Waiting for you" ? "sun" : undefined
  return (
    <span role="status" data-tone={tone} className={cn("inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs font-medium", tone ? "border-border" : status === "Failed" ? "border-destructive/30 text-destructive" : "border-border")}>
      {status === "Running" || status === "Retrying" ? <Spinner className="size-3" /> : status === "Failed" ? <AlertIcon className="size-3.5" /> : status === "Done" ? <TickIcon className="size-3.5" /> : <span aria-hidden className={cn("size-1.5 rounded-full", tone ? "bg-[var(--tone-solid)]" : "bg-muted-foreground")} />}
      {status}
      {status === "Waiting for you" && <span className="font-mono font-normal tabular-nums opacity-70">{waited}</span>}
    </span>
  )
}

function Start({ onStart }: { onStart: () => void }) {
  const [task, setTask] = React.useState("")
  const ideas = ["Find why checkout p95 regressed last week", "Triage the 12 new Sentry issues", "Draft the release notes for 2.4"]
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center px-6 py-20 text-center">
      <span className="grid size-10 place-items-center rounded-xl bg-muted"><PlayGlyph /></span>
      <h1 className="mt-5 text-lg font-semibold">Give ops-agent its first task</h1>
      <p className="mt-1 text-[13.5px] text-muted-foreground">Every step it takes shows up here, and anything that writes outside the workspace waits for you.</p>
      <form className="mt-6 flex w-full gap-2" onSubmit={(e) => { e.preventDefault(); onStart() }}>
        <input value={task} onChange={(e) => setTask(e.target.value)} placeholder="Describe the task…" aria-label="Task" className="h-10 flex-1 rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/40" />
        <Button type="submit" size="lg">Start run</Button>
      </form>
      <div className="mt-3 flex flex-wrap justify-center gap-1.5">
        {ideas.map((i) => <button key={i} type="button" onClick={() => setTask(i)} className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground transition-colors hover:text-foreground">{i}</button>)}
      </div>
    </div>
  )
}

function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading run">
      <div className="space-y-3 border-b border-border px-6 py-6"><Skeleton className="h-3 w-40" /><Skeleton className="h-6 w-3/4" /><Skeleton className="h-3 w-64" /></div>
      <div className="grid gap-8 px-6 py-6 lg:grid-cols-[1.25fr_1fr]">
        <div className="space-y-6">{[0, 1, 2, 3].map((i) => <div key={i} className="flex gap-3"><Skeleton className="size-4 rounded-full" /><div className="flex-1 space-y-2"><Skeleton className="h-3 w-1/2" /><Skeleton className="h-3 w-1/3" /></div></div>)}</div>
        <div className="space-y-3"><Skeleton className="h-2 w-full" /><Skeleton className="h-2 w-2/3" /><Skeleton className="mt-6 h-28 w-full" /></div>
      </div>
    </div>
  )
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div data-pro className="flex min-h-svh items-start justify-center bg-background p-4 md:p-8">
      <div className="bg-card w-full max-w-5xl overflow-hidden rounded-2xl border border-border">{children}</div>
    </div>
  )
}

export default function AgentRunBlock() {
  return <AgentRun state={usePreviewState()} />
}

function Person({ name, initials }: { name: string; initials: string }) {
  return (
    <Avatar size="sm" title={name}>
      <AvatarFallback className="text-[9px] font-medium">{initials}</AvatarFallback>
    </Avatar>
  )
}
