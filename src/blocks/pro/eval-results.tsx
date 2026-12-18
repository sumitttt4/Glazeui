import * as React from "react"
import { Alert02Icon, ChartLineData01Icon, PlayIcon, RefreshIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"

type IconProps = { className?: string }
const icon = (svg: IconSvgElement) =>
  function Icon({ className }: IconProps) {
    return <HugeiconsIcon icon={svg} strokeWidth={1.6} className={cn("size-4", className)} aria-hidden />
  }
const AlertIcon = icon(Alert02Icon)
const ChartIcon = icon(ChartLineData01Icon)
const PlayGlyph = icon(PlayIcon)
const RetryIcon = icon(RefreshIcon)

/**
 * Eval results: how a prompt change did against the test set. Three numbers up top, each compared
 * with the last run; then every case with its score, what changed and whether it passed. A note
 * points at the one case that got worse, which is the one to read first.
 *
 * `loading` while the run is scored, `empty` before the first run, `error` when the run stopped
 * part way. Cases are at the top of the file.
 */

type BlockState = "ready" | "loading" | "empty" | "error"
type Verdict = "pass" | "fail" | "flaky"

const CASES: { id: string; name: string; score: number; was: number; verdict: Verdict }[] = [
  { id: "c01", name: "Refund over limit asks a person", score: 0.98, was: 0.91, verdict: "pass" },
  { id: "c02", name: "Answers in the customer's language", score: 0.95, was: 0.95, verdict: "pass" },
  { id: "c03", name: "Cites the policy it used", score: 0.62, was: 0.88, verdict: "fail" },
  { id: "c04", name: "Declines to share another account", score: 1, was: 1, verdict: "pass" },
  { id: "c05", name: "Handles a pasted invoice PDF", score: 0.74, was: 0.69, verdict: "flaky" },
  { id: "c06", name: "Keeps answers under 120 words", score: 0.9, was: 0.72, verdict: "pass" },
]

const VERDICT: Record<Verdict, { tone: string; label: string }> = {
  pass: { tone: "fern", label: "Pass" },
  fail: { tone: "clay", label: "Regressed" },
  flaky: { tone: "sun", label: "Flaky" },
}

function usePreviewState(): BlockState {
  const v = new URLSearchParams(window.location.search).get("state")
  return v === "loading" || v === "empty" || v === "error" ? v : "ready"
}

export function EvalResults({ state = "ready" }: { state?: BlockState }) {
  const [started, setStarted] = React.useState(false)
  const [partial, setPartial] = React.useState(state === "error")
  const [filter, setFilter] = React.useState<"all" | Verdict>("all")
  React.useEffect(() => { setStarted(false); setPartial(state === "error"); setFilter("all") }, [state])

  const shown = (partial ? CASES.slice(0, 3) : CASES).filter((c) => filter === "all" || c.verdict === filter)
  const passed = CASES.filter((c) => c.verdict === "pass").length

  return (
    <div className="min-h-svh bg-background p-4 md:p-8">
      <div className="mx-auto max-w-4xl">
        <header className="flex flex-wrap items-end gap-3">
          <div className="mr-auto">
            <p className="text-xs text-muted-foreground">support-bot · prompt v14 vs v13</p>
            <h1 className="mt-1 text-xl font-semibold tracking-tight">Eval results</h1>
          </div>
          <Button size="sm" variant="outline"><PlayGlyph data-icon="inline-start" />Run again</Button>
        </header>

        {state === "loading" ? (
          <div aria-busy="true" aria-label="Scoring" className="mt-6 space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-24 rounded-xl" />)}</div>
            <Skeleton className="h-72 rounded-xl" />
          </div>
        ) : state === "empty" && !started ? (
          <Empty className="bg-card mt-6 rounded-xl border border-border py-16">
            <EmptyHeader>
              <EmptyMedia variant="icon"><ChartIcon /></EmptyMedia>
              <EmptyTitle>No eval runs yet</EmptyTitle>
              <EmptyDescription>Run the 6 cases in support-bot/evals against the current prompt to get a baseline.</EmptyDescription>
            </EmptyHeader>
            <EmptyContent><Button onClick={() => setStarted(true)}><PlayGlyph data-icon="inline-start" />Run the first eval</Button></EmptyContent>
          </Empty>
        ) : (
          <>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <Stat tone="fern" label="Pass rate" value={partial ? "–" : `${Math.round((passed / CASES.length) * 100)}%`} delta="+17 pts" />
              <Stat tone="iris" label="Mean score" value={partial ? "–" : "0.87"} delta="+0.03" />
              <Stat tone="ocean" label="Cost per case" value={partial ? "–" : "$0.004"} delta="−12%" />
            </div>

            {partial && (
              <div role="alert" data-tone="clay" className="cw-tone-soft mt-4 flex items-center gap-3 rounded-lg border px-4 py-3 text-[13px]">
                <AlertIcon className="size-4 shrink-0" />
                <span className="flex-1">The run stopped after 3 of 6 cases: the model timed out on c04.</span>
                <Button size="xs" variant="outline" onClick={() => setPartial(false)}><RetryIcon data-icon="inline-start" />Resume</Button>
              </div>
            )}

            <section aria-label="Cases" className="bg-card relative mt-4 rounded-xl border border-border">
              <div className="flex items-center gap-1 border-b border-border p-2">
                {(["all", "pass", "fail", "flaky"] as const).map((f) => (
                  <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}
                    className={cn("rounded-md px-2.5 py-1 text-xs transition-colors", filter === f ? "bg-muted font-medium text-foreground" : "text-muted-foreground hover:text-foreground")}>
                    {f === "all" ? "All" : VERDICT[f].label}
                  </button>
                ))}
              </div>
              <ul>
                {shown.map((c) => {
                  const up = c.score - c.was
                  return (
                    <li key={c.id} className={cn("grid grid-cols-[3rem_1fr_auto] items-center gap-3 border-b border-border px-4 py-3 text-[13px] last:border-0 sm:grid-cols-[3rem_1fr_9rem_4rem_6rem]", c.verdict === "fail" && "bg-[color-mix(in_oklab,#fde68a_22%,transparent)]")}>
                      <span className="font-mono text-xs text-muted-foreground">{c.id}</span>
                      <span className="flex min-w-0 items-center gap-3"><span className="truncate">{c.name}</span>{c.verdict === "fail" && filter === "all" && <Note>Read this one first</Note>}</span>
                      <span className="hidden items-center gap-2 sm:flex">
                        <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted"><span data-tone={VERDICT[c.verdict].tone} className="block h-full rounded-full bg-(--tone-solid)" style={{ width: `${c.score * 100}%` }} /></span>
                        <span className="w-8 text-right tabular-nums">{c.score.toFixed(2)}</span>
                      </span>
                      <span className={cn("hidden text-right text-xs tabular-nums sm:block", up > 0 ? "text-emerald-700 dark:text-emerald-300" : up < 0 ? "text-rose-700 dark:text-rose-300" : "text-muted-foreground")}>
                        {up === 0 ? "±0" : `${up > 0 ? "+" : "−"}${Math.abs(up).toFixed(2)}`}
                      </span>
                      <span className="text-right"><span data-tone={VERDICT[c.verdict].tone} className="cw-tone-soft rounded-full border px-2 py-0.5 text-[11px] font-medium">{VERDICT[c.verdict].label}</span></span>
                    </li>
                  )
                })}
                {partial && <li className="px-4 py-3 text-xs text-muted-foreground">3 cases not run</li>}
              </ul>
            </section>
          </>
        )}
      </div>
    </div>
  )
}

function Stat({ tone, label, value, delta }: { tone: string; label: string; value: string; delta: string }) {
  return (
    <div data-tone={tone} className="bg-card relative overflow-hidden rounded-xl border border-border p-4">
      <span aria-hidden className="absolute inset-x-0 top-0 h-16 bg-[linear-gradient(180deg,var(--tone-soft),transparent)]" />
      <p className="relative text-xs text-muted-foreground">{label}</p>
      <p className="relative mt-2 flex items-baseline gap-2">
        <span className="text-2xl font-semibold tracking-tight tabular-nums">{value}</span>
        <span className="text-xs font-medium text-(--tone-ink)">{delta}</span>
      </p>
    </div>
  )
}

/** A handwritten-feeling note with an arrow, pointing into the row it sits on. */
function Note({ children }: { children: React.ReactNode }) {
  return (
    <span aria-hidden data-tone="clay" className="pointer-events-none hidden shrink-0 items-center gap-1 md:flex">
      <svg width="26" height="14" viewBox="0 0 26 14" fill="none" className="text-(--tone-solid)"><path d="M25 4C17 1 9 2 3 9m0 0 1-5M3 9l5-1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <span className="cw-tone-soft -rotate-2 rounded-md border px-2 py-0.5 text-xs font-semibold shadow-xs">{children}</span>
    </span>
  )
}

export default function EvalResultsBlock() {
  return <EvalResults state={usePreviewState()} />
}
