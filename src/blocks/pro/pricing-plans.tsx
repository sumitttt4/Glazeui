import * as React from "react"
import { Alert02Icon, GlobeIcon, MinusSignIcon, RefreshIcon, Tick02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"

import { cn } from "@/lib/utils"
import { AnimatedNumber } from "@/components/ui/animated-number"
import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"

type IconProps = { className?: string }
const icon = (svg: IconSvgElement) =>
  function Icon({ className }: IconProps) {
    return <HugeiconsIcon icon={svg} strokeWidth={1.6} className={cn("size-4", className)} aria-hidden />
  }
const AlertIcon = icon(Alert02Icon)
const CheckIcon = icon(Tick02Icon)
const DashIcon = icon(MinusSignIcon)
const GlobeGlyph = icon(GlobeIcon)
const RetryIcon = icon(RefreshIcon)

/**
 * Pricing: three plans, a monthly and yearly switch that says what the year saves, one plan marked
 * as the one most teams pick, and a table below that compares every plan line by line.
 *
 * `loading` is the wait for prices from your billing provider, `error` is that request failing,
 * `empty` is a region where nothing is sold yet. Plans and features are at the top of the file.
 */

type BlockState = "ready" | "loading" | "empty" | "error"
type Cycle = "monthly" | "yearly"

type Plan = { id: string; name: string; blurb: string; monthly: number; yearly: number; cta: string; recommended?: boolean; points: string[] }

const PLANS: Plan[] = [
  { id: "starter", name: "Starter", blurb: "For one person shipping a side project.", monthly: 0, yearly: 0, cta: "Start free", points: ["1 workspace", "3 agents", "10k tokens a day", "Community support"] },
  { id: "team", name: "Team", blurb: "For a product team running agents every day.", monthly: 24, yearly: 19, cta: "Start a 14-day trial", recommended: true, points: ["Unlimited workspaces", "25 agents", "2M tokens a month", "Approvals and audit log", "Email support"] },
  { id: "scale", name: "Scale", blurb: "For companies with security reviews to pass.", monthly: 60, yearly: 48, cta: "Talk to sales", points: ["Everything in Team", "SSO and SCIM", "Your own model keys", "99.9% uptime SLA", "A named engineer"] },
]

type Row = { label: string; values: (string | boolean)[] }
const TABLE: { group: string; rows: Row[] }[] = [
  { group: "Usage", rows: [
    { label: "Workspaces", values: ["1", "Unlimited", "Unlimited"] },
    { label: "Agents", values: ["3", "25", "Unlimited"] },
    { label: "Tokens included", values: ["10k a day", "2M a month", "10M a month"] },
  ] },
  { group: "Control", rows: [
    { label: "Approvals for risky calls", values: [false, true, true] },
    { label: "Audit log", values: [false, "90 days", "Forever"] },
    { label: "SSO and SCIM", values: [false, false, true] },
  ] },
  { group: "Support", rows: [
    { label: "Response time", values: ["Best effort", "1 business day", "4 hours"] },
    { label: "Uptime SLA", values: [false, false, "99.9%"] },
  ] },
]

function usePreviewState(): BlockState {
  const v = new URLSearchParams(window.location.search).get("state")
  return v === "loading" || v === "empty" || v === "error" ? v : "ready"
}

export function PricingPlans({ state = "ready" }: { state?: BlockState }) {
  const [cycle, setCycle] = React.useState<Cycle>("yearly")
  const [failed, setFailed] = React.useState(state === "error")
  const [retrying, setRetrying] = React.useState(false)
  React.useEffect(() => setFailed(state === "error"), [state])

  const retry = () => {
    setRetrying(true)
    window.setTimeout(() => { setRetrying(false); setFailed(false) }, 900)
  }

  return (
    <div data-pro className="min-h-svh bg-background px-4 py-14 md:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="mx-auto max-w-xl text-center">
          <h1 className="text-3xl font-semibold tracking-tight text-balance">Pay for the agents you run</h1>
          <p className="mt-3 text-[15px] text-muted-foreground text-pretty">Every plan has the same models and the same speed. You pay for more agents, more tokens and more control.</p>
          <CycleSwitch value={cycle} onChange={setCycle} disabled={state !== "ready" || failed} />
        </header>

        {state === "loading" ? (
          <div aria-busy="true" aria-label="Loading prices" className="mt-10 grid gap-4 md:grid-cols-3">
            {PLANS.map((p) => (
              <div key={p.id} className="bg-card space-y-4 rounded-xl border border-border p-6">
                <Skeleton className="h-4 w-20" /><Skeleton className="h-9 w-28" /><Skeleton className="h-3 w-full" /><Skeleton className="h-9 w-full" />
                <div className="space-y-2 pt-2">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-3 w-3/4" />)}</div>
              </div>
            ))}
          </div>
        ) : state === "empty" ? (
          <Empty className="bg-card mt-10 rounded-xl border border-border py-16">
            <EmptyHeader>
              <EmptyMedia variant="icon"><GlobeGlyph /></EmptyMedia>
              <EmptyTitle>Not sold in your region yet</EmptyTitle>
              <EmptyDescription>Paid plans open in your country soon. The free plan works everywhere, and we can tell you when the rest arrive.</EmptyDescription>
            </EmptyHeader>
            <EmptyContent className="flex-row justify-center">
              <Button>Start free</Button>
              <Button variant="outline">Tell me when</Button>
            </EmptyContent>
          </Empty>
        ) : failed ? (
          <div role="alert" className="bg-card mt-10 flex flex-col items-center gap-3 rounded-xl border border-border px-6 py-14 text-center">
            <span className="grid size-9 place-items-center rounded-md bg-muted"><AlertIcon className="text-destructive" /></span>
            <p className="text-[14px] font-medium">Prices did not load</p>
            <p className="max-w-sm text-[13px] text-muted-foreground">The billing service did not answer. Nothing was charged; try again in a moment.</p>
            <Button size="sm" variant="outline" onClick={retry} disabled={retrying}>
              <RetryIcon data-icon="inline-start" className={cn(retrying && "animate-spin")} />{retrying ? "Loading" : "Try again"}
            </Button>
          </div>
        ) : (
          <>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {PLANS.map((p) => <PlanCard key={p.id} plan={p} cycle={cycle} />)}
            </div>
            <Compare />
          </>
        )}
      </div>
    </div>
  )
}

function CycleSwitch({ value, onChange, disabled }: { value: Cycle; onChange: (c: Cycle) => void; disabled?: boolean }) {
  return (
    <div role="radiogroup" aria-label="Billing cycle" className="mt-7 inline-flex rounded-lg border border-border bg-muted p-0.5 text-[13px]">
      {(["monthly", "yearly"] as const).map((c) => (
        <button
          key={c}
          type="button"
          role="radio"
          aria-checked={value === c}
          disabled={disabled}
          onClick={() => onChange(c)}
          className={cn(
            "flex h-8 items-center gap-1.5 rounded-md px-3 capitalize transition-colors disabled:opacity-50",
            value === c ? "bg-background text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"
          )}
        >
          {c}
          {c === "yearly" && <span className="text-xs text-muted-foreground">−20%</span>}
        </button>
      ))}
    </div>
  )
}

function PlanCard({ plan, cycle }: { plan: Plan; cycle: Cycle }) {
  const price = cycle === "yearly" ? plan.yearly : plan.monthly
  return (
    <section
      aria-label={plan.name}
      className={cn("bg-card relative flex flex-col rounded-xl border p-6", plan.recommended ? "border-foreground/25 shadow-sm" : "border-border")}
    >
      <div className="flex items-center gap-2">
        <h2 className="text-[14px] font-medium">{plan.name}</h2>
        {plan.recommended && <span className="rounded-full border border-border px-2 py-0.5 text-[11px] text-muted-foreground">Most teams</span>}
      </div>
      <p className="mt-4 flex items-baseline gap-1">
        <span className="text-4xl font-semibold tracking-tight tabular-nums">$<AnimatedNumber value={price} /></span>
        <span className="text-[13px] text-muted-foreground">{price ? "per seat / month" : "forever"}</span>
      </p>
      <p className="mt-1 h-4 text-xs text-muted-foreground">
        {price > 0 && cycle === "yearly" && <span className="animate-in fade-in">${price * 12} billed yearly · save ${(plan.monthly - plan.yearly) * 12}</span>}
      </p>
      <p className="mt-4 text-[13px] text-muted-foreground">{plan.blurb}</p>
      <Button className="mt-5 w-full" variant={plan.recommended ? "default" : "outline"}>{plan.cta}</Button>
      <ul className="mt-6 space-y-2.5 text-[13px]">
        {plan.points.map((pt) => (
          <li key={pt} className="flex items-start gap-2"><CheckIcon className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />{pt}</li>
        ))}
      </ul>
    </section>
  )
}

function Compare() {
  return (
    <section aria-label="Compare plans" className="mt-16">
      <h2 className="text-lg font-semibold tracking-tight">Compare plans</h2>
      <div className="relative mt-4 overflow-x-auto rounded-xl border border-border">
        <table className="bg-card w-full min-w-[560px] text-[13px]">
          <thead>
            <tr className="border-b border-border">
              <th className="w-[34%] px-4 py-3 text-left font-normal text-muted-foreground"><span className="sr-only">Feature</span></th>
              {PLANS.map((p) => <th key={p.id} scope="col" className="px-4 py-3 text-left font-medium">{p.name}</th>)}
            </tr>
          </thead>
          {TABLE.map((g) => (
            <tbody key={g.group}>
              <tr><th colSpan={4} scope="colgroup" className="bg-muted/50 px-4 py-2 text-left text-xs font-medium text-muted-foreground">{g.group}</th></tr>
              {g.rows.map((r) => (
                <tr key={r.label} className="border-t border-border">
                  <th scope="row" className="px-4 py-2.5 text-left font-normal">{r.label}</th>
                  {r.values.map((v, i) => (
                    <td key={i} className="px-4 py-2.5">
                      {v === true ? <CheckIcon className="size-3.5" /> : v === false ? <DashIcon className="size-3.5 text-muted-foreground/60" /> : v}
                      {typeof v === "boolean" && <span className="sr-only">{v ? "Included" : "Not included"}</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
    </section>
  )
}

export default function PricingPlansBlock() {
  return <PricingPlans state={usePreviewState()} />
}
