import * as React from "react"
import { Alert02Icon, Search01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"

type IconProps = { className?: string }
const icon = (svg: IconSvgElement) =>
  function Icon({ className }: IconProps) {
    return <HugeiconsIcon icon={svg} strokeWidth={1.8} className={cn("size-4", className)} aria-hidden />
  }
const AlertIcon = icon(Alert02Icon)
const SearchIcon = icon(Search01Icon)

/**
 * Knowledge sources: what an agent can read, and whether it read it. Each source says how many
 * documents made it in and when; a source with documents that failed lists them with the reason
 * in plain words. "Try a question" runs a retrieval against the sources so you can see which
 * passages the agent would be handed before you ship.
 *
 * `loading` while sources are listed, `empty` no sources yet, `error` a source whose access has
 * expired. Sources, documents and passages are made up at the top of the file.
 */

type BlockState = "ready" | "loading" | "empty" | "error"

type Source = {
  id: string
  name: string
  from: string
  docs: number
  synced: string
  syncing?: number
  failed?: { doc: string; why: string }[]
}

const SOURCES: Source[] = [
  { id: "help", name: "Help center", from: "Zendesk Guide", docs: 1284, synced: "4 min ago" },
  { id: "policies", name: "Policies", from: "Notion", docs: 312, synced: "syncing", syncing: 68 },
  { id: "contracts", name: "Customer contracts", from: "Google Drive", docs: 87, synced: "1 hr ago", failed: [
    { doc: "Northwind MSA 2024 (signed).pdf", why: "A scanned PDF with no text in it. Run it through OCR, or upload the original." },
    { doc: "Pricing appendix — all regions.xlsx", why: "Over the 20 MB limit for one file. Split it by region." },
  ] },
  { id: "docs", name: "Developer docs", from: "GitHub · acme/docs", docs: 96, synced: "yesterday" },
]

const PASSAGES = [
  { source: "Help center", doc: "Refunds and double charges", text: "If you were charged twice for the same invoice, we refund the second charge within 5 working days.", words: ["charged", "twice", "refund", "double"] },
  { source: "Policies", doc: "Refund policy §2.1", text: "Refunds under $2,000 can be issued by support without a manager, once the customer is verified.", words: ["refund", "support", "manager", "verified"] },
  { source: "Customer contracts", doc: "Lumen order form", text: "Annual plans are billed upfront and refunded pro rata if cancelled in the first 30 days.", words: ["annual", "refund", "cancel", "billed"] },
  { source: "Developer docs", doc: "Webhooks · charge.refunded", text: "charge.refunded fires once per refund, with the amount in the smallest currency unit.", words: ["webhook", "refund", "charge", "api"] },
  { source: "Help center", doc: "Changing seats", text: "Adding a seat mid-month charges the difference for the days left in the cycle.", words: ["seat", "charge", "billing", "plan"] },
]

function score(q: string, words: string[]) {
  const terms = q.toLowerCase().split(/\W+/).filter((t) => t.length > 2)
  if (!terms.length) return 0
  const hits = terms.filter((t) => words.some((w) => w.startsWith(t.slice(0, 5)) || t.startsWith(w.slice(0, 5)))).length
  return hits / terms.length
}

function usePreviewState(): BlockState {
  const v = new URLSearchParams(window.location.search).get("state")
  return v === "loading" || v === "empty" || v === "error" ? v : "ready"
}

export function KnowledgeSources({ state = "ready" }: { state?: BlockState }) {
  const [open, setOpen] = React.useState("contracts")
  const [skipped, setSkipped] = React.useState<string[]>([])
  const [q, setQ] = React.useState("I was charged twice, can I get a refund?")
  const [asked, setAsked] = React.useState<string | null>("I was charged twice, can I get a refund?")
  const [searching, setSearching] = React.useState(false)
  const [reconnecting, setReconnecting] = React.useState(false)
  React.useEffect(() => { setOpen("contracts"); setSkipped([]); setReconnecting(false) }, [state])

  const ask = (e: React.FormEvent) => {
    e.preventDefault()
    if (!q.trim()) return
    setSearching(true)
    window.setTimeout(() => { setAsked(q); setSearching(false) }, 500)
  }
  const results = asked ? PASSAGES.map((p) => ({ ...p, score: score(asked, p.words) })).filter((p) => p.score > 0).sort((a, b) => b.score - a.score).slice(0, 3) : []

  const sources = state === "error" ? SOURCES.map((s) => (s.id === "policies" ? { ...s, synced: "access expired", syncing: undefined } : s)) : SOURCES
  const total = sources.reduce((n, s) => n + s.docs, 0)

  return (
    <div data-pro className="min-h-svh bg-background p-4 md:p-8">
      <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[1fr_22rem]">
        <section className="bg-card overflow-hidden rounded-xl border border-border">
          <header className="flex items-end justify-between gap-4 border-b border-border px-5 py-4">
            <div>
              <h2 className="text-[15px] font-semibold">Knowledge</h2>
              <p className="mt-0.5 text-[13px] text-muted-foreground">What support-bot can read when it answers.</p>
            </div>
            {state === "ready" || state === "error" ? <p className="text-[13px] text-muted-foreground tabular-nums">{total.toLocaleString("en-US")} documents</p> : null}
          </header>

          {state === "loading" ? (
            <div aria-busy="true" aria-label="Loading sources" className="divide-y divide-border">
              {[0, 1, 2, 3].map((i) => <div key={i} className="flex items-center gap-4 px-5 py-4"><Skeleton className="size-8 rounded-md" /><div className="flex-1 space-y-2"><Skeleton className="h-3 w-40" /><Skeleton className="h-3 w-24" /></div><Skeleton className="h-3 w-16" /></div>)}
            </div>
          ) : state === "empty" ? (
            <div className="px-6 py-14 text-center">
              <p className="text-sm font-medium">Nothing to read yet</p>
              <p className="mx-auto mt-1 max-w-sm text-[13px] text-muted-foreground">Without sources, support-bot answers from the model alone. Connect where your answers already live.</p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {["Notion", "Google Drive", "Zendesk Guide", "Upload files"].map((s) => <Button key={s} variant="outline" size="sm">{s}</Button>)}
              </div>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {state === "error" && (
                <li role="alert" className="flex flex-wrap items-center gap-3 bg-muted/50 px-5 py-3 text-[13px]">
                  <AlertIcon className="size-4 shrink-0" />
                  <span className="flex-1">Access to Notion expired on Dec 17. Policies is frozen at its last sync, so answers may be out of date.</span>
                  <Button size="sm" onClick={() => setReconnecting(true)} disabled={reconnecting}>{reconnecting ? <><Spinner />Opening Notion</> : "Reconnect"}</Button>
                </li>
              )}
              {sources.map((s) => {
                const failed = (s.failed ?? []).filter((f) => !skipped.includes(f.doc))
                const expanded = open === s.id && failed.length > 0
                return (
                  <li key={s.id}>
                    <button
                      className="flex w-full items-center gap-4 px-5 py-3.5 text-left hover:bg-muted/40"
                      aria-expanded={s.failed ? expanded : undefined}
                      onClick={() => setOpen(open === s.id ? "" : s.id)}
                    >
                      <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-md border border-border text-[11px] font-semibold text-muted-foreground">{s.from[0]}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[13.5px] font-medium">{s.name}</span>
                        <span className="block truncate text-xs text-muted-foreground">{s.from} · {s.docs.toLocaleString("en-US")} documents</span>
                      </span>
                      <span className="text-right text-xs">
                        {s.syncing !== undefined ? (
                          <span className="flex items-center gap-2 text-muted-foreground">
                            <span className="h-1 w-16 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-foreground/60" style={{ width: `${s.syncing}%` }} /></span>
                            {s.syncing}%
                          </span>
                        ) : failed.length ? (
                          <span data-tone="sun" className="font-medium text-[var(--tone-ink)]">{failed.length} didn't load</span>
                        ) : (
                          <span className={s.synced === "access expired" ? "font-medium" : "text-muted-foreground"}>{s.synced === "access expired" ? "Access expired" : `Synced ${s.synced}`}</span>
                        )}
                      </span>
                    </button>
                    {expanded && (
                      <ul className="mx-5 mb-4 divide-y divide-border rounded-lg border border-border">
                        {failed.map((f) => (
                          <li key={f.doc} className="flex items-start gap-3 px-4 py-3 text-[13px]">
                            <span className="min-w-0 flex-1">
                              <span className="block truncate font-medium">{f.doc}</span>
                              <span className="mt-0.5 block text-muted-foreground">{f.why}</span>
                            </span>
                            <Button variant="ghost" size="sm" onClick={() => setSkipped((x) => [...x, f.doc])}>Skip</Button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <aside className="bg-card h-fit rounded-xl border border-border p-5">
          <h3 className="text-[13.5px] font-medium">Try a question</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">The passages support-bot would be handed.</p>
          <form onSubmit={ask} className="mt-4 flex items-center gap-2 rounded-lg border border-input px-3 focus-within:ring-2 focus-within:ring-ring/40">
            <SearchIcon className="size-3.5 text-muted-foreground" />
            <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Question" className="h-9 flex-1 bg-transparent text-[13px] outline-none" disabled={state === "loading" || state === "empty"} />
            {searching && <Spinner className="size-3.5" />}
          </form>
          {state === "ready" || state === "error" ? (
            <ol className="mt-4 space-y-3" aria-live="polite">
              {results.length === 0 && asked && <li className="text-[13px] text-muted-foreground">Nothing close. support-bot would answer this from the model alone, or say it doesn't know.</li>}
              {results.map((r, i) => (
                <li key={r.doc} className="text-[13px]">
                  <p className="flex items-baseline justify-between gap-2 text-xs text-muted-foreground">
                    <span className="truncate">{i + 1}. {r.source} · {r.doc}</span>
                    <span className="font-mono tabular-nums">{(0.6 + r.score * 0.33).toFixed(2)}</span>
                  </p>
                  <p className="mt-1 leading-relaxed">{r.text}</p>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-4 text-[13px] text-muted-foreground">{state === "loading" ? "Waiting for sources." : "Connect a source to try a question."}</p>
          )}
        </aside>
      </div>
    </div>
  )
}

export default function KnowledgeSourcesBlock() {
  return <KnowledgeSources state={usePreviewState()} />
}
