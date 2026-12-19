import * as React from "react"
import { Alert02Icon, ArrowRight01Icon, Search01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

type IconProps = { className?: string }
const icon = (svg: IconSvgElement) =>
  function Icon({ className }: IconProps) {
    return <HugeiconsIcon icon={svg} strokeWidth={1.8} className={cn("size-4", className)} aria-hidden />
  }
const AlertIcon = icon(Alert02Icon)
const ArrowIcon = icon(ArrowRight01Icon)
const SearchIcon = icon(Search01Icon)

/**
 * Integrations: the directory page a marketing site keeps for "does it work with ours?". Search
 * and a few kinds narrow it; each card says in one line what an agent can do there. Picking one
 * opens what it can read, what it can change, and what always waits for a person: the question
 * a buyer is really asking.
 *
 * `loading` while the directory loads, `empty` a search with no match and a way to ask for it,
 * `error` a directory that did not load. Monograms stand in for logos; swap in your own marks.
 */

type BlockState = "ready" | "loading" | "empty" | "error"
type Kind = "Messaging" | "Support" | "Payments" | "Data" | "Code"

type Integration = { name: string; kind: Kind; line: string; reads: string[]; writes: string[]; asks: string[]; by: "Official" | "Community" }

const INTEGRATIONS: Integration[] = [
  { name: "Slack", kind: "Messaging", line: "Post updates and answer approvals from a thread.", reads: ["Channels you add it to"], writes: ["Messages as the app"], asks: ["Messages to more than 50 people"], by: "Official" },
  { name: "Gmail", kind: "Messaging", line: "Draft replies and send them once you agree.", reads: ["Threads with a label you choose"], writes: ["Drafts"], asks: ["Sending any email"], by: "Official" },
  { name: "Zendesk", kind: "Support", line: "Read tickets, reply, and tag what it handled.", reads: ["Tickets and help center"], writes: ["Replies, tags, internal notes"], asks: ["Closing a ticket"], by: "Official" },
  { name: "Intercom", kind: "Support", line: "Answer conversations and hand off with a summary.", reads: ["Conversations, articles"], writes: ["Replies, notes"], asks: ["Replies to VIP customers"], by: "Community" },
  { name: "Stripe", kind: "Payments", line: "Look up charges and issue refunds within a limit.", reads: ["Customers, charges, invoices"], writes: ["Refunds under your limit"], asks: ["Refunds over the limit", "Cancelling a subscription"], by: "Official" },
  { name: "Razorpay", kind: "Payments", line: "Check payments and refunds in rupees.", reads: ["Payments, refunds"], writes: ["Refunds under your limit"], asks: ["Refunds over the limit"], by: "Community" },
  { name: "Postgres", kind: "Data", line: "Query with a read-only role, or write with approval.", reads: ["Schemas you allow"], writes: ["Nothing by default"], asks: ["Any write or DDL"], by: "Official" },
  { name: "BigQuery", kind: "Data", line: "Answer questions from your warehouse.", reads: ["Datasets you allow"], writes: ["Saved queries"], asks: ["Queries over 10 GB"], by: "Official" },
  { name: "GitHub", kind: "Code", line: "Open pull requests and review diffs.", reads: ["Repos you install it on"], writes: ["Branches, pull requests, comments"], asks: ["Merging", "Anything on main"], by: "Official" },
  { name: "Linear", kind: "Code", line: "File issues from conversations and keep them updated.", reads: ["Teams you add"], writes: ["Issues, comments"], asks: ["Closing an issue"], by: "Community" },
]

const KINDS: ("All" | Kind)[] = ["All", "Messaging", "Support", "Payments", "Data", "Code"]

function usePreviewState(): BlockState {
  const v = new URLSearchParams(window.location.search).get("state")
  return v === "loading" || v === "empty" || v === "error" ? v : "ready"
}

export function Integrations({ state = "ready" }: { state?: BlockState }) {
  const [kind, setKind] = React.useState<(typeof KINDS)[number]>("All")
  const [q, setQ] = React.useState("")
  const [open, setOpen] = React.useState<string | null>("Stripe")
  const [requested, setRequested] = React.useState(false)
  React.useEffect(() => { setKind("All"); setQ(state === "empty" ? "Freshdesk" : ""); setOpen(state === "ready" ? "Stripe" : null); setRequested(false) }, [state])

  const list = INTEGRATIONS.filter((i) => (kind === "All" || i.kind === kind) && (i.name + i.line).toLowerCase().includes(q.trim().toLowerCase()))
  const picked = INTEGRATIONS.find((i) => i.name === open)

  return (
    <div className="min-h-svh bg-background px-4 py-14 md:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="max-w-xl">
          <h2 className="text-3xl font-semibold tracking-tight">Works with what you run</h2>
          <p className="mt-3 text-[15px] text-muted-foreground">Every integration says what an agent can read, what it can change, and what always waits for a person.</p>
        </header>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <label className="flex h-9 w-full items-center gap-2 rounded-lg border border-input bg-card px-3 focus-within:ring-2 focus-within:ring-ring/40 sm:w-64">
            <SearchIcon className="size-3.5 text-muted-foreground" />
            <span className="sr-only">Search integrations</span>
            <input value={q} onChange={(e) => { setQ(e.target.value); setRequested(false) }} placeholder="Search" className="flex-1 bg-transparent text-[13px] outline-none" />
          </label>
          <div role="tablist" aria-label="Kind" className="flex flex-wrap gap-1">
            {KINDS.map((k) => (
              <button key={k} role="tab" aria-selected={kind === k} onClick={() => setKind(k)} className={cn("rounded-full px-3 py-1.5 text-[13px] transition-colors", kind === k ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground")}>{k}</button>
            ))}
          </div>
        </div>

        {state === "loading" ? (
          <div aria-busy="true" aria-label="Loading integrations" className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => <div key={i} className="bg-card space-y-3 rounded-xl border border-border p-4"><Skeleton className="size-9 rounded-lg" /><Skeleton className="h-3 w-24" /><Skeleton className="h-3 w-full" /></div>)}
          </div>
        ) : state === "error" ? (
          <div role="alert" className="mt-6 rounded-xl border border-dashed border-border px-6 py-14 text-center">
            <AlertIcon className="mx-auto size-5 text-muted-foreground" />
            <p className="mt-3 text-sm font-medium">The directory didn't load</p>
            <p className="mt-1 text-[13px] text-muted-foreground">Every integration is also listed in the docs.</p>
            <div className="mt-5 flex justify-center gap-2"><Button size="sm" variant="outline">Try again</Button><Button size="sm" variant="ghost">Open the docs</Button></div>
          </div>
        ) : list.length === 0 ? (
          <div role="status" className="mt-6 rounded-xl border border-dashed border-border px-6 py-14 text-center">
            <p className="text-sm font-medium">No “{q.trim()}” yet</p>
            {requested ? (
              <p className="mt-1 text-[13px] text-muted-foreground">Asked. We build the most-requested one each month and email everyone who asked.</p>
            ) : (
              <>
                <p className="mt-1 text-[13px] text-muted-foreground">Ask for it, or connect it yourself with any HTTP API and a schema.</p>
                <div className="mt-5 flex justify-center gap-2"><Button size="sm" onClick={() => setRequested(true)}>Ask for {q.trim() || "it"}</Button><Button size="sm" variant="ghost">Use the HTTP tool</Button></div>
              </>
            )}
          </div>
        ) : (
          <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
            <ul className="grid gap-3 sm:grid-cols-2">
              {list.map((i) => {
                const on = i.name === open
                return (
                  <li key={i.name}>
                    <button onClick={() => setOpen(on ? null : i.name)} aria-pressed={on} className={cn("bg-card group flex h-full w-full flex-col rounded-xl border p-4 text-left transition-colors", on ? "border-foreground/40" : "border-border hover:border-foreground/20")}>
                      <span className="flex w-full items-center gap-3">
                        <span aria-hidden className="grid size-9 place-items-center rounded-lg border border-border bg-muted/50 text-[13px] font-semibold">{i.name.slice(0, 2)}</span>
                        <span className="flex-1">
                          <span className="block text-[13.5px] font-medium">{i.name}</span>
                          <span className="block text-xs text-muted-foreground">{i.kind}{i.by === "Community" && " · Community"}</span>
                        </span>
                        <ArrowIcon className={cn("size-3.5 text-muted-foreground transition-transform", on ? "translate-x-0.5 text-foreground" : "opacity-0 group-hover:opacity-100")} />
                      </span>
                      <span className="mt-3 text-[13px] leading-snug text-muted-foreground">{i.line}</span>
                    </button>
                  </li>
                )
              })}
            </ul>

            <aside aria-live="polite" className="bg-card rounded-xl border border-border p-5 lg:sticky lg:top-6">
              {picked ? (
                <>
                  <div className="flex items-center gap-3">
                    <span aria-hidden className="grid size-10 place-items-center rounded-lg border border-border bg-muted/50 text-sm font-semibold">{picked.name.slice(0, 2)}</span>
                    <div><h3 className="text-[15px] font-semibold">{picked.name}</h3><p className="text-xs text-muted-foreground">{picked.by} integration</p></div>
                  </div>
                  <Rules title="Reads" items={picked.reads} />
                  <Rules title="Changes" items={picked.writes} />
                  <Rules title="Always asks first" items={picked.asks} strong />
                  <Button className="mt-6 w-full">Connect {picked.name}</Button>
                </>
              ) : (
                <p className="text-[13px] text-muted-foreground">Pick an integration to see what an agent can read, change, and must ask about.</p>
              )}
            </aside>
          </div>
        )}
      </div>
    </div>
  )
}

function Rules({ title, items, strong }: { title: string; items: string[]; strong?: boolean }) {
  return (
    <div className="mt-5 border-t border-border pt-4">
      <p className="text-xs text-muted-foreground">{title}</p>
      <ul className="mt-2 space-y-1 text-[13px]">{items.map((x) => <li key={x} className={cn(strong && "font-medium")}>{x}</li>)}</ul>
    </div>
  )
}

export default function IntegrationsBlock() {
  return <Integrations state={usePreviewState()} />
}
