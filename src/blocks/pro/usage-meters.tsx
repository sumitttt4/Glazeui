import * as React from "react"
import { Alert02Icon, ArrowUpRight01Icon, ChartLineData01Icon, RefreshIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"

import { cn } from "@/lib/utils"
import { AnimatedNumber } from "@/components/ui/animated-number"
import { Button } from "@/components/ui/button"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"

type IconProps = { className?: string }
const icon = (svg: IconSvgElement) =>
  function Icon({ className }: IconProps) {
    return <HugeiconsIcon icon={svg} strokeWidth={1.6} className={cn("size-4", className)} aria-hidden />
  }
const AlertIcon = icon(Alert02Icon)
const UpIcon = icon(ArrowUpRight01Icon)
const ChartIcon = icon(ChartLineData01Icon)
const RetryIcon = icon(RefreshIcon)

/**
 * Usage meters: what you bill on, measured. A list of meters on the left, each counting one kind of
 * event; the chosen meter on the right as a total, its change against the last period and a bar
 * per day in the meter's own colour, with the customers who used it most below.
 *
 * `loading` while events are aggregated, `empty` before any event arrives, `error` when the
 * aggregation is behind. Meters and numbers are made up at the top of the file.
 */

type BlockState = "ready" | "loading" | "empty" | "error"
type Tone = "iris" | "fern" | "clay" | "sun" | "ocean"
type Range = "7d" | "30d" | "90d"

type Meter = { id: string; name: string; event: string; unit: string; tone: Tone; total: number; change: number; series: number[]; top: [string, number][] }

const seed = (n: number, base: number, k: number) => Array.from({ length: n }, (_, i) => Math.round(base * (0.55 + 0.45 * Math.abs(Math.sin(i * k + 1.3)) + i / (n * 2.2))))

const METERS: Meter[] = [
  { id: "runs", name: "Agent runs", event: "agent.run", unit: "runs", tone: "ocean", total: 215_987, change: 7.6, series: seed(90, 6200, 0.9), top: [["Northwind", 41_210], ["Lumen", 33_904], ["Tidewater", 18_455]] },
  { id: "tokens", name: "Model tokens", event: "llm.tokens", unit: "M tokens", tone: "iris", total: 1_842, change: 12.4, series: seed(90, 52, 0.6), top: [["Lumen", 402], ["Northwind", 377], ["Kite", 190]] },
  { id: "tools", name: "Tool calls", event: "tool.call", unit: "calls", tone: "fern", total: 1_204_118, change: -3.1, series: seed(90, 38_000, 1.3), top: [["Brightline", 220_431], ["Northwind", 198_002], ["Fieldnote", 87_120]] },
  { id: "approvals", name: "Approvals", event: "approval.answered", unit: "answers", tone: "sun", total: 9_384, change: 21.9, series: seed(90, 240, 0.4), top: [["Northwind", 2_104], ["Tidewater", 1_377], ["Lumen", 960]] },
]

function usePreviewState(): BlockState {
  const v = new URLSearchParams(window.location.search).get("state")
  return v === "loading" || v === "empty" || v === "error" ? v : "ready"
}

export function UsageMeters({ state = "ready" }: { state?: BlockState }) {
  const [chosen, setChosen] = React.useState(METERS[0].id)
  const [range, setRange] = React.useState<Range>("30d")
  const [behind, setBehind] = React.useState(state === "error")
  const [hover, setHover] = React.useState<number | null>(null)
  React.useEffect(() => setBehind(state === "error"), [state])

  const meter = METERS.find((m) => m.id === chosen)!
  const days = range === "7d" ? 7 : range === "30d" ? 30 : 90
  const series = meter.series.slice(-days)
  const max = Math.max(...series)

  return (
    <div data-pro className="min-h-svh bg-background p-4 md:p-8">
      <div className="bg-card mx-auto grid max-w-6xl overflow-hidden rounded-xl border border-border md:grid-cols-[15rem_1fr]">
        <nav aria-label="Meters" className="border-b border-border p-2 md:border-r md:border-b-0">
          <p className="px-2 py-2 text-xs font-medium text-muted-foreground">Meters</p>
          {state === "loading" ? (
            <div className="space-y-2 p-2">{METERS.map((m) => <Skeleton key={m.id} className="h-10 w-full" />)}</div>
          ) : (
            METERS.map((m) => (
              <button key={m.id} type="button" aria-current={m.id === chosen || undefined} onClick={() => setChosen(m.id)}
                className={cn("flex w-full items-center gap-2.5 rounded-md px-2 py-2 text-left transition-colors hover:bg-muted/60", m.id === chosen && "bg-muted")}>
                <span data-tone={m.tone} className="size-2 shrink-0 rounded-full bg-(--tone-solid)" aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-medium">{m.name}</span>
                  <span className="block truncate font-mono text-[11px] text-muted-foreground">{m.event}</span>
                </span>
              </button>
            ))
          )}
        </nav>

        <section aria-label={meter.name} data-tone={meter.tone} className="min-w-0 p-5 md:p-6">
          <header className="flex flex-wrap items-start gap-3">
            <div className="mr-auto">
              <h1 className="text-[15px] font-medium">{meter.name}</h1>
              <p className="text-[13px] text-muted-foreground">Counts <code className="rounded bg-muted px-1 font-mono text-[12px]">{meter.event}</code> events</p>
            </div>
            <div role="radiogroup" aria-label="Range" className="flex rounded-md border border-border p-0.5 text-xs">
              {(["7d", "30d", "90d"] as const).map((r) => (
                <button key={r} type="button" role="radio" aria-checked={range === r} onClick={() => setRange(r)}
                  className={cn("rounded px-2.5 py-1 tabular-nums", range === r ? "bg-muted font-medium" : "text-muted-foreground hover:text-foreground")}>{r}</button>
              ))}
            </div>
          </header>

          {state === "loading" ? (
            <div aria-busy="true" className="mt-6 space-y-4"><Skeleton className="h-9 w-40" /><Skeleton className="h-56 w-full" /><Skeleton className="h-24 w-full" /></div>
          ) : state === "empty" ? (
            <Empty className="mt-6 rounded-lg border border-dashed border-border py-16">
              <EmptyHeader>
                <EmptyMedia variant="icon"><ChartIcon /></EmptyMedia>
                <EmptyTitle>No events yet</EmptyTitle>
                <EmptyDescription>Send an <code className="font-mono">{meter.event}</code> event from your app and it shows here within a minute.</EmptyDescription>
              </EmptyHeader>
              <pre className="mx-auto mt-2 rounded-md bg-muted px-3 py-2 text-left font-mono text-[11.5px]">{`glaze.ingest({ name: "${meter.event}", customer: "cus_123" })`}</pre>
            </Empty>
          ) : (
            <>
              {behind && (
                <div role="alert" data-tone="sun" className="cw-tone-soft mt-5 flex items-center gap-3 rounded-lg border px-3.5 py-2.5 text-[13px]">
                  <AlertIcon className="size-4 shrink-0" /><span className="flex-1">Numbers are 14 minutes behind: 3,120 events are still being counted.</span>
                  <Button size="xs" variant="outline" onClick={() => setBehind(false)}><RetryIcon data-icon="inline-start" />Refresh</Button>
                </div>
              )}
              <p className="mt-5 flex items-baseline gap-3">
                <span className="text-3xl font-semibold tracking-tight tabular-nums"><AnimatedNumber value={hover !== null ? series[hover] : meter.total} duration={hover !== null ? 300 : 600} /></span>
                <span className="text-[13px] text-muted-foreground">{hover !== null ? `${meter.unit} on day ${hover + 1}` : meter.unit}</span>
                {hover === null && (
                  <span className={cn("flex items-center gap-0.5 text-xs font-medium", meter.change >= 0 ? "text-muted-foreground" : "text-rose-700 dark:text-rose-300")}>
                    <UpIcon className={cn("size-3.5", meter.change < 0 && "rotate-90")} />{Math.abs(meter.change)}% vs previous {range}
                  </span>
                )}
              </p>

              <div className="mt-5 flex h-56 items-end gap-[2px] border-b border-border" role="img" aria-label={`${meter.name} per day over ${days} days`} onMouseLeave={() => setHover(null)}>
                {series.map((v, i) => (
                  <span key={i} onMouseEnter={() => setHover(i)}
                    className={cn("flex-1 rounded-t-[3px] transition-colors", (hover === null ? i === series.length - 1 : hover === i) ? "bg-(--tone-solid)" : "bg-foreground/15")}
                    style={{ height: `${(v / max) * 100}%` }} />
                ))}
              </div>
              <div className="mt-1.5 flex justify-between text-[11px] text-muted-foreground"><span>{days} days ago</span><span>Today</span></div>

              <h2 className="mt-7 text-xs font-medium text-muted-foreground">Top customers</h2>
              <ul className="mt-2 divide-y divide-border text-[13px]">
                {meter.top.map(([name, n]) => (
                  <li key={name} className="flex items-center gap-3 py-2">
                    <span className="w-28 truncate">{name}</span>
                    <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-foreground/35" style={{ width: `${(n / meter.top[0][1]) * 100}%` }} /></span>
                    <span className="w-20 text-right tabular-nums text-muted-foreground"><AnimatedNumber value={n} /></span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>
    </div>
  )
}

export default function UsageMetersBlock() {
  return <UsageMeters state={usePreviewState()} />
}
