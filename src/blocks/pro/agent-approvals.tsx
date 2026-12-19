import * as React from "react"
import { CheckmarkCircle02Icon, Clock01Icon, Shield01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import { StatusCallout } from "@/components/ui/status-callout"

type IconProps = { className?: string }
const icon = (svg: IconSvgElement) =>
  function Icon({ className }: IconProps) {
    return <HugeiconsIcon icon={svg} strokeWidth={1.6} className={cn("size-4", className)} aria-hidden />
  }
const DoneIcon = icon(CheckmarkCircle02Icon)
const ClockIcon = icon(Clock01Icon)
const ShieldIcon = icon(Shield01Icon)

/**
 * Agent approvals: the queue of calls your agents will not make without a person. Each request
 * says which agent asked, what it wants to do, how risky that is and why it asked; pick one to see
 * the exact call, then approve or deny it. Risk is coloured, everything else stays quiet.
 *
 * `loading` while the queue is fetched, `empty` once nothing is waiting, `error` when an approval
 * did not reach the agent. Requests are at the top of the file.
 */

type BlockState = "ready" | "loading" | "empty" | "error"
type Tone = "iris" | "fern" | "clay" | "sun" | "ocean"
type Risk = "high" | "medium" | "low"

type Request = { id: string; agent: string; tone: Tone; action: string; reason: string; call: string; risk: Risk; age: string }

const REQUESTS: Request[] = [
  { id: "r1", agent: "ops-agent", tone: "iris", action: "Open a pull request on acme/web", reason: "Fix for the checkout p95 regression is ready and tests pass.", call: "github.pulls.create\n  repo: acme/web\n  base: main\n  head: agent/checkout-tax", risk: "medium", age: "2m" },
  { id: "r2", agent: "billing-bot", tone: "sun", action: "Refund $1,240 to Northwind", reason: "Customer was charged twice on Dec 1; the second charge has no matching invoice.", call: "stripe.refunds.create\n  charge: ch_3Q…8fA\n  amount: 124000\n  reason: duplicate", risk: "high", age: "6m" },
  { id: "r3", agent: "support-bot", tone: "ocean", action: "Email 18 customers about the outage", reason: "They opened tickets during the 14:02 incident; the draft explains the fix.", call: "mail.send\n  to: 18 recipients\n  template: incident-1214", risk: "low", age: "11m" },
  { id: "r4", agent: "data-agent", tone: "fern", action: "Drop table events_2024_q1", reason: "Archived to cold storage yesterday; the table is 1.8 TB and unused.", call: "warehouse.sql\n  DROP TABLE events_2024_q1;", risk: "high", age: "23m" },
]

const RISK: Record<Risk, { tone: Tone | null; label: string }> = {
  high: { tone: "clay", label: "High risk" },
  medium: { tone: "sun", label: "Medium" },
  low: { tone: null, label: "Low" },
}

function usePreviewState(): BlockState {
  const v = new URLSearchParams(window.location.search).get("state")
  return v === "loading" || v === "empty" || v === "error" ? v : "ready"
}

export function AgentApprovals({ state = "ready" }: { state?: BlockState }) {
  const [queue, setQueue] = React.useState(state === "empty" ? [] : REQUESTS)
  const [chosen, setChosen] = React.useState(REQUESTS[1].id)
  const [log, setLog] = React.useState<{ id: string; verdict: "approved" | "denied" }[]>([])
  const [failed, setFailed] = React.useState(state === "error")

  React.useEffect(() => {
    setQueue(state === "empty" ? [] : REQUESTS); setChosen(REQUESTS[1].id); setLog([]); setFailed(state === "error")
  }, [state])

  const current = queue.find((r) => r.id === chosen) ?? queue[0]
  const decide = (verdict: "approved" | "denied") => {
    if (!current) return
    const rest = queue.filter((r) => r.id !== current.id)
    setLog([{ id: current.id, verdict }, ...log])
    setQueue(rest)
    setChosen(rest[0]?.id ?? "")
  }

  return (
    <div data-pro className="min-h-svh bg-background p-4 md:p-8">
      <div className="bg-card mx-auto flex max-w-5xl flex-col overflow-hidden rounded-xl border border-border">
        <header className="flex items-center gap-3 border-b border-border px-5 py-3.5">
          <h1 className="text-[15px] font-medium">Approvals</h1>
          {state !== "loading" && (
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium tabular-nums text-muted-foreground">
              {queue.length ? `${queue.length} waiting` : "All clear"}
            </span>
          )}
          <span className="ml-auto text-xs text-muted-foreground">Agents pause until someone answers</span>
        </header>

        {state === "loading" ? (
          <div aria-busy="true" aria-label="Loading approvals" className="grid gap-0 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
            <div className="space-y-px border-r border-border">{Array.from({ length: 4 }, (_, i) => <div key={i} className="space-y-2 p-4"><Skeleton className="h-3 w-24" /><Skeleton className="h-4 w-3/4" /></div>)}</div>
            <div className="space-y-3 p-6"><Skeleton className="h-5 w-2/3" /><Skeleton className="h-3 w-full" /><Skeleton className="h-28 w-full" /><Skeleton className="h-9 w-48" /></div>
          </div>
        ) : !current ? (
          <Empty className="min-h-[460px]">
            <EmptyHeader>
              <EmptyMedia variant="icon"><DoneIcon /></EmptyMedia>
              <EmptyTitle>Nothing waiting on you</EmptyTitle>
              <EmptyDescription>When an agent wants to do something risky, it asks here first. {log.length > 0 && `You answered ${log.length} just now.`}</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="grid min-h-[460px] md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
            <ul aria-label="Waiting" className="border-b border-border md:border-r md:border-b-0">
              {queue.map((r) => (
                <li key={r.id}>
                  <button
                    type="button"
                    aria-current={r.id === current.id || undefined}
                    onClick={() => setChosen(r.id)}
                    className={cn("flex w-full items-start gap-3 border-b border-border px-4 py-3.5 text-left transition-colors last:border-0 hover:bg-muted/50", r.id === current.id && "bg-muted/70")}
                  >
                    <Avatar name={r.agent} tone={r.tone} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2 text-xs text-muted-foreground">{r.agent}<span aria-hidden>·</span><ClockIcon className="size-3" />{r.age}</span>
                      <span className="mt-0.5 block truncate text-[13.5px] font-medium">{r.action}</span>
                    </span>
                    <RiskPill risk={r.risk} />
                  </button>
                </li>
              ))}
            </ul>

            <section aria-label="Request" className="flex flex-col gap-4 p-6">
              <div className="flex items-center gap-2"><Avatar name={current.agent} tone={current.tone} /><span className="text-[13px] text-muted-foreground">{current.agent} asks to</span></div>
              <h2 className="text-xl font-semibold tracking-tight text-balance">{current.action}</h2>
              <p className="text-[13.5px] text-muted-foreground">{current.reason}</p>
              <div className="rounded-lg bg-muted/60 p-1.5">
                <pre className="bg-card overflow-x-auto rounded-md border border-border px-3 py-2.5 font-mono text-[12px] leading-relaxed text-foreground/85">{current.call}</pre>
              </div>
              {failed && (
                <StatusCallout status="error" title="That approval did not reach the agent" onDismiss={() => setFailed(false)}>
                  billing-bot went offline before it read your answer. Nothing was refunded; answer again once it is back.
                </StatusCallout>
              )}
              <div className="mt-auto flex items-center gap-2 pt-2">
                <Button onClick={() => (failed ? setFailed(false) : decide("approved"))}><ShieldIcon data-icon="inline-start" />Approve</Button>
                <Button variant="outline" onClick={() => decide("denied")}>Deny</Button>
                <span className="ml-auto text-xs text-muted-foreground">Logged to the audit trail</span>
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  )
}

function RiskPill({ risk }: { risk: Risk }) {
  const tone = RISK[risk].tone
  return tone
    ? <span data-tone={tone} className="flex shrink-0 items-center gap-1.5 text-[11px] font-medium text-(--tone-ink)"><span className="size-1.5 rounded-full bg-(--tone-solid)" />{RISK[risk].label}</span>
    : <span className="shrink-0 text-[11px] text-muted-foreground">{RISK[risk].label}</span>
}

function Avatar({ name, tone }: { name: string; tone: Tone }) {
  return <span data-tone={tone} className="grid size-7 shrink-0 place-items-center rounded-full bg-muted text-[11px] font-semibold text-muted-foreground uppercase" aria-hidden>{name[0]}</span>
}

export default function AgentApprovalsBlock() {
  return <AgentApprovals state={usePreviewState()} />
}
