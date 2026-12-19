import * as React from "react"
import {
  Alert02Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  Coins01Icon,
  PlayIcon,
  RefreshIcon,
  Shield01Icon,
  StopIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import { StatusCallout } from "@/components/ui/status-callout"
import { StepList, type Step } from "@/components/ui/tool-steps"

type IconProps = { className?: string }
const icon = (svg: IconSvgElement) =>
  function Icon({ className }: IconProps) {
    return <HugeiconsIcon icon={svg} strokeWidth={1.6} className={cn("size-4", className)} aria-hidden />
  }
const AlertIcon = icon(Alert02Icon)
const CheckIcon = icon(CheckmarkCircle02Icon)
const ClockIcon = icon(Clock01Icon)
const CoinsIcon = icon(Coins01Icon)
const PlayGlyph = icon(PlayIcon)
const RetryIcon = icon(RefreshIcon)
const ShieldIcon = icon(Shield01Icon)
const StopGlyph = icon(StopIcon)

/**
 * Agent run: one run of an agent, start to finish. The header says what it was asked and what it
 * has cost so far; the steps say what it did; an approval card holds the one call it will not make
 * on its own; the output panel is what it made.
 *
 * Every state a real run has is here: `loading` while the run is fetched, `empty` before there has
 * been one, `error` when a step failed. The data is made up and lives at the top of the file; the
 * approval and retry move the run on with a timer where your agent would.
 */

type BlockState = "ready" | "loading" | "empty" | "error"

const TASK = "Find why checkout p95 regressed last week and open a fix"

const BEFORE: Step[] = [
  { id: "s1", label: "Searched traces for /checkout, last 14 days", status: "done", detail: "traces.search service=web route=/checkout since=14d", detailLabel: "Query", output: "1,204 traces · p95 412ms → 968ms from Tue 14:02" },
  { id: "s2", label: "Read 3 deploys around Tue 14:02", status: "done", detail: "deploys.list from=Tue 12:00 to=Tue 16:00", detailLabel: "Query", output: "web@4812 · web@4813 · cart@771" },
  { id: "s3", label: "Edited src/cart/totals.ts", status: "done", patch: "@@ -18,7 +18,6 @@\n export async function totals(cart) {\n-  const rates = await Promise.all(cart.items.map((i) => tax.rate(i.region)))\n+  const regions = [...new Set(cart.items.map((i) => i.region))]\n+  const rates = await tax.rates(regions)\n   return sum(cart.items, rates)\n }" },
]
const FAILED: Step = { id: "s4", label: "Ran the checkout test suite", status: "error", detail: "npm test -- checkout", detailLabel: "Command", error: "totals › applies regional tax: expected 18.40, received 18.04" }
const PASSED: Step = { id: "s4", label: "Ran the checkout test suite", status: "done", detail: "npm test -- checkout", detailLabel: "Command", output: "42 passed in 6.1s" }

const OUTPUT = `The regression came from cart@771, which fetched one tax rate per item instead of one per region. A cart of 30 items made 30 calls to the tax service.

The fix batches the lookup by region: one call for a typical cart. On the replayed traces p95 is back to 431ms.`

function usePreviewState(): BlockState {
  const v = new URLSearchParams(window.location.search).get("state")
  return v === "loading" || v === "empty" || v === "error" ? v : "ready"
}

type Phase = "waiting" | "approved" | "denied"

export function AgentRun({ state = "ready" }: { state?: BlockState }) {
  const [phase, setPhase] = React.useState<Phase>("waiting")
  const [failed, setFailed] = React.useState(state === "error")
  const [retrying, setRetrying] = React.useState(false)
  const [started, setStarted] = React.useState(false)

  React.useEffect(() => {
    setFailed(state === "error")
    setPhase("waiting")
    setStarted(false)
  }, [state])

  if (state === "loading") return <Shell><Loading /></Shell>
  if (state === "empty" && !started)
    return (
      <Shell>
        <Empty className="flex-1">
          <EmptyHeader>
            <EmptyMedia variant="icon"><PlayGlyph /></EmptyMedia>
            <EmptyTitle>No runs yet</EmptyTitle>
            <EmptyDescription>Give the agent a task. Each step it takes, and anything it needs you to approve, shows up here.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button onClick={() => setStarted(true)}><PlayGlyph data-icon="inline-start" />Start a run</Button>
          </EmptyContent>
        </Empty>
      </Shell>
    )

  const retry = () => {
    setRetrying(true)
    window.setTimeout(() => { setRetrying(false); setFailed(false) }, 900)
  }

  const steps: Step[] = failed
    ? [...BEFORE, FAILED]
    : retrying
      ? [...BEFORE, { ...PASSED, status: "running", output: undefined }]
      : [...BEFORE, PASSED]
  const done = !failed && phase === "approved"
  const status = failed ? "Failed" : phase === "denied" ? "Stopped" : done ? "Done" : "Needs approval"

  return (
    <Shell>
      <header className="flex flex-wrap items-start gap-x-6 gap-y-3 border-b border-border px-5 py-4">
        <div className="min-w-0 flex-1 basis-64">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>Run 1,284</span>
            <span aria-hidden>·</span>
            <span>ops-agent</span>
          </div>
          <h1 className="mt-1 text-[15px] font-medium text-balance">{TASK}</h1>
        </div>
        <dl className="flex items-center gap-5 text-xs">
          <Stat label="Status"><RunBadge status={status} /></Stat>
          <Stat label="Elapsed"><span className="inline-flex items-center gap-1 tabular-nums"><ClockIcon className="size-3.5 text-muted-foreground" />{done ? "2m 41s" : "2m 12s"}</span></Stat>
          <Stat label="Cost"><span className="inline-flex items-center gap-1 tabular-nums"><CoinsIcon className="size-3.5 text-muted-foreground" />{done ? "$0.38" : "$0.31"}</span></Stat>
        </dl>
      </header>

      <div className="grid min-h-0 flex-1 gap-5 overflow-auto p-5 md:grid-cols-[1fr_minmax(0,0.9fr)]">
        <section aria-label="Steps" className="flex min-w-0 flex-col gap-3">
          <h2 className="text-xs font-medium text-muted-foreground">Steps</h2>
          <StepList steps={steps} />
          {failed && (
            <StatusCallout status="error" title="A step failed">
              <p>The tax total is off by 0.36 for carts that mix regions. The agent can try again with the failing test in view.</p>
              <div className="mt-2 flex gap-2">
                <Button size="sm" variant="outline" onClick={retry} disabled={retrying}>
                  <RetryIcon data-icon="inline-start" className={cn(retrying && "animate-spin")} />
                  {retrying ? "Retrying" : "Retry step"}
                </Button>
              </div>
            </StatusCallout>
          )}
          {!failed && phase === "waiting" && (
            <Approval onApprove={() => setPhase("approved")} onDeny={() => setPhase("denied")} />
          )}
          {!failed && phase === "denied" && (
            <StatusCallout status="warning" title="Pull request not opened" onDismiss={() => setPhase("waiting")}>
              The fix is kept on the branch agent/checkout-tax. Nothing left this workspace.
            </StatusCallout>
          )}
          {done && (
            <StatusCallout status="success" title="Pull request #2318 opened">
              Assigned to the payments team for review.
            </StatusCallout>
          )}
        </section>

        <section aria-label="Output" className="flex min-w-0 flex-col gap-3">
          <h2 className="text-xs font-medium text-muted-foreground">Output</h2>
          <div className="bg-card rounded-lg border border-border p-4 text-[13px] leading-relaxed">
            {failed ? (
              <p className="text-muted-foreground">The agent writes its answer once every step has passed.</p>
            ) : (
              OUTPUT.split("\n\n").map((p, i) => <p key={i} className={cn(i > 0 && "mt-3")}>{p}</p>)
            )}
            {!failed && (
              <dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-md border border-border bg-border text-xs">
                <Metric label="p95 before" value="968ms" />
                <Metric label="p95 after" value="431ms" />
                <Metric label="Tax calls per cart" value="30 → 1" />
                <Metric label="Files changed" value="1" />
              </dl>
            )}
          </div>
        </section>
      </div>
    </Shell>
  )
}

function Approval({ onApprove, onDeny }: { onApprove: () => void; onDeny: () => void }) {
  return (
    <div role="group" aria-label="Approval needed" className="bg-card rounded-lg border border-border p-4">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-md bg-muted text-foreground"><ShieldIcon /></span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-medium">Open a pull request on acme/web?</p>
          <p className="mt-1 text-xs text-muted-foreground">This writes outside the workspace. The agent stops here until you choose.</p>
          <pre className="mt-3 overflow-x-auto rounded-md bg-muted px-3 py-2 font-mono text-[11.5px] text-foreground/80">github.pulls.create base=main head=agent/checkout-tax</pre>
          <div className="mt-3 flex gap-2">
            <Button size="sm" onClick={onApprove}>Approve</Button>
            <Button size="sm" variant="ghost" onClick={onDeny}>Deny</Button>
          </div>
        </div>
      </div>
    </div>
  )
}

function RunBadge({ status }: { status: string }) {
  const Glyph = status === "Done" ? CheckIcon : status === "Failed" ? AlertIcon : status === "Stopped" ? StopGlyph : ShieldIcon
  return (
    <Badge variant={status === "Failed" ? "destructive" : "outline"} className="gap-1">
      <Glyph className="size-3" />
      {status}
    </Badge>
  )
}

function Stat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium">{children}</dd>
    </div>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-card px-3 py-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 font-medium tabular-nums">{value}</dd>
    </div>
  )
}

function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading run" className="flex flex-1 flex-col">
      <div className="flex items-start gap-6 border-b border-border px-5 py-4">
        <div className="flex-1 space-y-2"><Skeleton className="h-3 w-32" /><Skeleton className="h-4 w-3/4" /></div>
        <Skeleton className="h-8 w-44" />
      </div>
      <div className="grid flex-1 gap-5 p-5 md:grid-cols-2">
        <div className="space-y-2">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-8 w-full" />)}<Skeleton className="mt-4 h-28 w-full" /></div>
        <div className="space-y-2"><Skeleton className="h-3 w-full" /><Skeleton className="h-3 w-11/12" /><Skeleton className="h-3 w-4/5" /><Skeleton className="mt-4 h-24 w-full" /></div>
      </div>
    </div>
  )
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh items-start justify-center bg-background p-4 md:p-8">
      <div className="bg-card flex min-h-[520px] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-border">{children}</div>
    </div>
  )
}

export default function AgentRunBlock() {
  return <AgentRun state={usePreviewState()} />
}
