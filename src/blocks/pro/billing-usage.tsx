import * as React from "react"
import { CreditCardIcon, Download01Icon, Invoice01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import { StatusCallout } from "@/components/ui/status-callout"

type IconProps = { className?: string }
const icon = (svg: IconSvgElement) =>
  function Icon({ className }: IconProps) {
    return <HugeiconsIcon icon={svg} strokeWidth={1.6} className={cn("size-4", className)} aria-hidden />
  }
const CardIcon = icon(CreditCardIcon)
const DownloadIcon = icon(Download01Icon)
const InvoiceIcon = icon(Invoice01Icon)

/**
 * Billing and usage: the settings page a paying customer opens. The plan and when it renews, usage
 * against each limit, the card on file and every invoice so far.
 *
 * `loading` is the wait for the billing provider, `empty` is a new account with no invoices yet,
 * `error` is a payment that failed, with a way to fix the card. The figures are at the top of the file.
 */

type BlockState = "ready" | "loading" | "empty" | "error"

const METERS = [
  { label: "Agent runs", used: 3_412, limit: 5_000, unit: "" },
  { label: "Tokens", used: 1.62, limit: 2, unit: "M" },
  { label: "Seats", used: 9, limit: 10, unit: "" },
]

const INVOICES = [
  { id: "INV-0042", date: "Dec 1, 2026", amount: "$228.00", status: "Paid" },
  { id: "INV-0037", date: "Nov 1, 2026", amount: "$228.00", status: "Paid" },
  { id: "INV-0031", date: "Oct 1, 2026", amount: "$204.00", status: "Paid" },
  { id: "INV-0026", date: "Sep 1, 2026", amount: "$180.00", status: "Refunded" },
]

function usePreviewState(): BlockState {
  const v = new URLSearchParams(window.location.search).get("state")
  return v === "loading" || v === "empty" || v === "error" ? v : "ready"
}

export function BillingUsage({ state = "ready" }: { state?: BlockState }) {
  const [failed, setFailed] = React.useState(state === "error")
  React.useEffect(() => setFailed(state === "error"), [state])
  const fresh = state === "empty"

  return (
    <div data-pro className="min-h-svh bg-background px-4 py-10 md:px-8">
      <div className="mx-auto max-w-4xl">
        <header>
          <h1 className="text-xl font-semibold tracking-tight">Billing</h1>
          <p className="mt-1 text-[13px] text-muted-foreground">Acme workspace · billed to finance@acme.example</p>
        </header>

        {state === "loading" ? <Loading /> : (
          <div className="mt-6 space-y-4">
            {failed && (
              <StatusCallout status="error" title="Your last payment failed">
                <p>The card ending 4242 was declined on Dec 1. Update it by Dec 15 to keep your agents running.</p>
                <div className="mt-2 flex gap-2">
                  <Button size="sm" onClick={() => setFailed(false)}>Update card</Button>
                  <Button size="sm" variant="ghost" onClick={() => setFailed(false)}>Retry payment</Button>
                </div>
              </StatusCallout>
            )}

            <div className="grid gap-4 md:grid-cols-[1.2fr_1fr]">
              <Card title="Plan">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[15px] font-medium">Team <span className="font-normal text-muted-foreground">· yearly</span></p>
                    <p className="mt-1 text-[13px] text-muted-foreground">{fresh ? "Trial ends Dec 31, 2026" : "Renews Jan 1, 2027 for $2,280"}</p>
                  </div>
                  <p className="text-2xl font-semibold tracking-tight tabular-nums">$19<span className="text-[13px] font-normal text-muted-foreground"> / seat</span></p>
                </div>
                <div className="mt-5 flex gap-2">
                  <Button size="sm" variant="outline">Change plan</Button>
                  <Button size="sm" variant="ghost">Cancel</Button>
                </div>
              </Card>

              <Card title="Payment method">
                {fresh ? (
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[13px] text-muted-foreground">No card yet. Add one before the trial ends.</p>
                    <Button size="sm">Add card</Button>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <span className="grid h-9 w-12 place-items-center rounded-md border border-border bg-muted"><CardIcon className="size-4" /></span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-medium">Visa ending 4242</p>
                      <p className={cn("text-xs", failed ? "text-destructive" : "text-muted-foreground")}>{failed ? "Declined on Dec 1" : "Expires 08 / 2028"}</p>
                    </div>
                    <Button size="sm" variant="outline">Edit</Button>
                  </div>
                )}
              </Card>
            </div>

            <Card title="Usage this period" aside="Dec 1 – Dec 31">
              <div className="grid gap-5 sm:grid-cols-3">
                {METERS.map((m) => {
                  const used = fresh ? 0 : m.used
                  const ratio = used / m.limit
                  return (
                    <div key={m.label}>
                      <div className="flex items-baseline justify-between text-[13px]">
                        <span>{m.label}</span>
                        <span className="tabular-nums text-muted-foreground">{used.toLocaleString()}{m.unit} / {m.limit.toLocaleString()}{m.unit}</span>
                      </div>
                      <div role="meter" aria-label={m.label} aria-valuemin={0} aria-valuemax={m.limit} aria-valuenow={used} className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                        <div className={cn("h-full rounded-full", ratio >= 0.9 ? "bg-destructive/80" : "bg-foreground/70")} style={{ width: `${Math.max(ratio * 100, used ? 2 : 0)}%` }} />
                      </div>
                      {ratio >= 0.9 && <p className="mt-1.5 text-xs text-muted-foreground">One seat left. Adding more bills pro rata.</p>}
                    </div>
                  )
                })}
              </div>
            </Card>

            <Card title="Invoices" flush>
              {fresh ? (
                <Empty className="py-10">
                  <EmptyHeader>
                    <EmptyMedia variant="icon"><InvoiceIcon /></EmptyMedia>
                    <EmptyTitle>No invoices yet</EmptyTitle>
                    <EmptyDescription>Your first invoice arrives when the trial ends.</EmptyDescription>
                  </EmptyHeader>
                </Empty>
              ) : (
                <div className="relative overflow-x-auto">
                <table className="w-full min-w-[480px] text-[13px]">
                  <thead>
                    <tr className="border-y border-border text-xs text-muted-foreground">
                      <th className="px-5 py-2 text-left font-normal">Invoice</th>
                      <th className="px-5 py-2 text-left font-normal">Date</th>
                      <th className="px-5 py-2 text-right font-normal">Amount</th>
                      <th className="px-5 py-2 text-left font-normal">Status</th>
                      <th className="px-5 py-2"><span className="sr-only">Download</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {INVOICES.map((inv, i) => {
                      const status = failed && i === 0 ? "Failed" : inv.status
                      return (
                        <tr key={inv.id} className="border-b border-border last:border-0">
                          <td className="px-5 py-2.5 font-mono text-xs whitespace-nowrap">{inv.id}</td>
                          <td className="px-5 py-2.5 whitespace-nowrap text-muted-foreground">{inv.date}</td>
                          <td className="px-5 py-2.5 text-right tabular-nums">{inv.amount}</td>
                          <td className="px-5 py-2.5"><Badge variant={status === "Failed" ? "destructive" : status === "Paid" ? "outline" : "secondary"}>{status}</Badge></td>
                          <td className="px-5 py-2.5 text-right">
                            <Button size="icon-xs" variant="ghost" aria-label={`Download ${inv.id}`}><DownloadIcon className="size-3.5" /></Button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
                </div>
              )}
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}

function Card({ title, aside, flush, children }: { title: string; aside?: string; flush?: boolean; children: React.ReactNode }) {
  return (
    <section aria-label={title} className={cn("bg-card rounded-xl border border-border", flush ? "pt-4" : "p-5")}>
      <header className={cn("mb-4 flex items-baseline justify-between", flush && "px-5 mb-3")}>
        <h2 className="text-[13px] font-medium text-muted-foreground">{title}</h2>
        {aside && <span className="text-xs text-muted-foreground">{aside}</span>}
      </header>
      {children}
    </section>
  )
}

function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading billing" className="mt-6 space-y-4">
      <div className="grid gap-4 md:grid-cols-[1.2fr_1fr]">
        <Skeleton className="h-36 rounded-xl" /><Skeleton className="h-36 rounded-xl" />
      </div>
      <Skeleton className="h-28 rounded-xl" />
      <Skeleton className="h-56 rounded-xl" />
    </div>
  )
}

export default function BillingUsageBlock() {
  return <BillingUsage state={usePreviewState()} />
}
