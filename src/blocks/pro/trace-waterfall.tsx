import * as React from "react"
import { Alert02Icon, RefreshIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"

type IconProps = { className?: string }
const icon = (svg: IconSvgElement) =>
  function Icon({ className }: IconProps) {
    return <HugeiconsIcon icon={svg} strokeWidth={1.8} className={cn("size-4", className)} aria-hidden />
  }
const AlertIcon = icon(Alert02Icon)
const RetryIcon = icon(RefreshIcon)

/**
 * Trace waterfall: where one agent run spent its time. Spans sit on a shared clock, nested under
 * the run; bars are grey, the span you pick is ink, and the slowest tool call is named in words, not
 * painted. Picking a span shows what went in, what came out, and what it cost.
 *
 * `loading` while spans arrive, `empty` a run that is still queued, `error` a trace that did not
 * load. The run is made up at the top of the file.
 */

type BlockState = "ready" | "loading" | "empty" | "error"
type Kind = "run" | "llm" | "tool" | "retrieval" | "check"

type Span = {
  id: string
  name: string
  kind: Kind
  start: number
  end: number
  depth: number
  tokens?: number
  cost?: number
  input: string
  output: string
}

const RUN = { title: "Answer ticket #4821", agent: "support-bot", model: "claude-sonnet", at: "Dec 18, 14:02" }

const SPANS: Span[] = [
  { id: "s0", name: "support-bot.run", kind: "run", start: 0, end: 6400, depth: 0, tokens: 14180, cost: 0.031, input: "Ticket #4821: “I was charged twice this month.”", output: "Refund issued for the duplicate charge; reply sent." },
  { id: "s1", name: "retrieve help-center", kind: "retrieval", start: 110, end: 930, depth: 1, input: "query: charged twice refund", output: "4 chunks · top score 0.91 (Refund policy §2.1)" },
  { id: "s2", name: "plan", kind: "llm", start: 950, end: 2080, depth: 1, tokens: 3120, cost: 0.006, input: "System prompt v13 + ticket + 4 chunks", output: "Look up charges, then check the invoice before refunding." },
  { id: "s3", name: "stripe.charges.list", kind: "tool", start: 2120, end: 3360, depth: 1, input: "customer: cus_N4w…, limit: 10", output: "2 charges of $1,240 on Dec 1, one without an invoice" },
  { id: "s4", name: "zendesk.ticket.get", kind: "tool", start: 2120, end: 2540, depth: 1, input: "id: 4821", output: "Requester: Northwind billing · priority normal" },
  { id: "s5", name: "answer", kind: "llm", start: 3400, end: 6180, depth: 1, tokens: 9840, cost: 0.023, input: "Plan + tool results + refund policy", output: "Drafted a reply and a refund for ch_3Q…8fA" },
  { id: "s6", name: "stream to client", kind: "llm", start: 4100, end: 6180, depth: 2, tokens: 612, input: "—", output: "First token at 4.1 s" },
  { id: "s7", name: "policy check", kind: "check", start: 6190, end: 6390, depth: 1, input: "Refund under $2,000 · customer verified", output: "Pass" },
]

const KIND_LABEL: Record<Kind, string> = { run: "Run", llm: "Model", tool: "Tool", retrieval: "Retrieval", check: "Check" }
const TOTAL = SPANS[0].end
const TICKS = [0, 1000, 2000, 3000, 4000, 5000, 6000]

const ms = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(2)} s` : `${n} ms`)

function usePreviewState(): BlockState {
  const v = new URLSearchParams(window.location.search).get("state")
  return v === "loading" || v === "empty" || v === "error" ? v : "ready"
}

export function TraceWaterfall({ state = "ready" }: { state?: BlockState }) {
  const [selected, setSelected] = React.useState("s3")
  const [slowOnly, setSlowOnly] = React.useState(false)
  const [retrying, setRetrying] = React.useState(false)
  React.useEffect(() => { setSelected("s3"); setSlowOnly(false); setRetrying(false) }, [state])

  const slowest = SPANS.filter((s) => s.kind === "tool").reduce((a, b) => (b.end - b.start > a.end - a.start ? b : a))
  const rows = slowOnly ? SPANS.filter((s) => s.depth === 0 || s.end - s.start >= 1000) : SPANS
  const span = SPANS.find((s) => s.id === selected) ?? SPANS[0]

  return (
    <div data-pro className="min-h-svh bg-background p-4 md:p-8">
      <div className="bg-card mx-auto max-w-5xl overflow-hidden rounded-xl border border-border">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border px-5 py-4">
          <div>
            <p className="font-mono text-xs text-muted-foreground">{RUN.agent} · {RUN.at}</p>
            <h2 className="mt-1 text-[15px] font-semibold">{RUN.title}</h2>
          </div>
          {state === "ready" && (
            <dl className="flex gap-6 text-[13px]">
              <Stat label="Duration" value={ms(TOTAL)} />
              <Stat label="Tokens" value={SPANS[0].tokens!.toLocaleString("en-US")} />
              <Stat label="Cost" value={`$${SPANS[0].cost!.toFixed(3)}`} />
            </dl>
          )}
        </header>

        {state === "loading" ? (
          <div aria-busy="true" aria-label="Loading the trace" className="space-y-3 p-5">
            {[70, 30, 45, 55, 25, 80, 40].map((w, i) => (
              <div key={i} className="flex items-center gap-4"><Skeleton className="h-3 w-40" /><Skeleton className="h-3" style={{ width: `${w * 0.6}%`, marginLeft: `${i * 4}%` }} /></div>
            ))}
          </div>
        ) : state === "empty" ? (
          <div role="status" className="px-6 py-16 text-center">
            <p className="text-sm font-medium">This run hasn't started</p>
            <p className="mx-auto mt-1 max-w-sm text-[13px] text-muted-foreground">It's third in the queue for support-bot. Spans appear here as each step begins.</p>
          </div>
        ) : state === "error" ? (
          <div role="alert" className="px-6 py-16 text-center">
            <AlertIcon className="mx-auto size-5 text-muted-foreground" />
            <p className="mt-3 text-sm font-medium">The trace didn't load</p>
            <p className="mx-auto mt-1 max-w-sm text-[13px] text-muted-foreground">Spans are a few minutes behind right now. The run itself finished; only the trace is late.</p>
            <Button variant="outline" size="sm" className="mt-5" onClick={() => setRetrying(true)} disabled={retrying}><RetryIcon className="size-3.5" />{retrying ? "Trying again…" : "Try again"}</Button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between gap-3 px-5 pt-4 pb-2 text-[13px]">
              <p className="text-muted-foreground">
                Slowest tool call: <button className="font-medium text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground" onClick={() => setSelected(slowest.id)}>{slowest.name}</button>, {ms(slowest.end - slowest.start)}
              </p>
              <label className="flex shrink-0 items-center gap-2 whitespace-nowrap text-muted-foreground">
                <Switch checked={slowOnly} onCheckedChange={setSlowOnly} size="sm" />
                Over 1 s only
              </label>
            </div>

            <div className="overflow-x-auto">
            <div role="listbox" aria-label="Spans" className="relative min-w-[640px] px-2 pb-3">
              {/* The shared clock: labels in their own row, lines behind the bars. */}
              <div aria-hidden className="pointer-events-none absolute inset-y-0 right-5 left-64">
                {TICKS.map((t) => (
                  <div key={t} className="absolute inset-y-0 w-px" style={{ left: `${(t / TOTAL) * 100}%`, backgroundImage: "linear-gradient(var(--border) 50%, transparent 50%)", backgroundSize: "1px 6px" }} />
                ))}
              </div>
              <div aria-hidden className="relative mr-3 ml-[15.5rem] h-5">
                {TICKS.map((t) => (
                  <span key={t} className="absolute top-0 -translate-x-1/2 font-mono text-[10px] text-muted-foreground" style={{ left: `${(t / TOTAL) * 100}%` }}>{t / 1000}s</span>
                ))}
              </div>
              {rows.map((s) => {
                const on = s.id === selected
                const dur = s.end - s.start
                return (
                  <button
                    key={s.id}
                    role="option"
                    aria-selected={on}
                    onClick={() => setSelected(s.id)}
                    className={cn("relative flex w-full items-center rounded-md py-1.5 pr-3 text-left text-[13px] transition-colors", on ? "bg-muted" : "hover:bg-muted/50")}
                  >
                    <span className="flex w-60 shrink-0 items-center gap-2 truncate pl-3" style={{ paddingLeft: 12 + s.depth * 14 }}>
                      <span className="w-14 shrink-0 text-[11px] text-muted-foreground">{KIND_LABEL[s.kind]}</span>
                      <span className={cn("truncate", s.kind === "tool" || s.kind === "run" ? "font-mono text-[12px]" : "")}>{s.name}</span>
                    </span>
                    <span className="relative ml-2 h-5 flex-1">
                      <span
                        className={cn("absolute top-1/2 h-2.5 -translate-y-1/2 rounded-sm transition-colors", on ? "bg-foreground" : s.depth === 0 ? "bg-foreground/15" : "bg-foreground/30")}
                        style={{ left: `${(s.start / TOTAL) * 100}%`, width: `max(3px, ${(dur / TOTAL) * 100}%)` }}
                      />
                      {s.depth > 0 && <span
                        className="absolute top-1/2 -translate-y-1/2 pl-1.5 font-mono text-[11px] whitespace-nowrap text-muted-foreground tabular-nums"
                        style={(s.end / TOTAL) > 0.86 ? { right: `${100 - (s.start / TOTAL) * 100}%`, paddingRight: 6 } : { left: `${(s.end / TOTAL) * 100}%` }}
                      >
                        {ms(dur)}
                      </span>}
                    </span>
                  </button>
                )
              })}
            </div>

            </div>

            <section aria-label="Span details" className="grid gap-px border-t border-border bg-border md:grid-cols-[1fr_1fr_14rem]">
              <Detail label="Input">{span.input}</Detail>
              <Detail label="Output">{span.output}</Detail>
              <div className="bg-card px-5 py-4 text-[13px]">
                <p className="text-xs text-muted-foreground">{KIND_LABEL[span.kind]} · {span.name}</p>
                <dl className="mt-3 space-y-1.5 tabular-nums">
                  <Row label="Started" value={`+${ms(span.start)}`} />
                  <Row label="Took" value={ms(span.end - span.start)} />
                  {span.tokens && <Row label="Tokens" value={span.tokens.toLocaleString("en-US")} />}
                  {span.cost && <Row label="Cost" value={`$${span.cost.toFixed(3)}`} />}
                </dl>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return <div><dt className="text-xs text-muted-foreground">{label}</dt><dd className="mt-0.5 font-medium tabular-nums">{value}</dd></div>
}

function Row({ label, value }: { label: string; value: string }) {
  return <div className="flex justify-between gap-3"><dt className="text-muted-foreground">{label}</dt><dd>{value}</dd></div>
}

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="bg-card px-5 py-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-2 text-[13px] leading-relaxed">{children}</p>
    </div>
  )
}

export default function TraceWaterfallBlock() {
  return <TraceWaterfall state={usePreviewState()} />
}
