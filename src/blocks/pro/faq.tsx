import * as React from "react"
import { Alert02Icon, RefreshIcon, Search01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"

import { cn } from "@/lib/utils"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

type IconProps = { className?: string }
const icon = (svg: IconSvgElement) =>
  function Icon({ className }: IconProps) {
    return <HugeiconsIcon icon={svg} strokeWidth={1.6} className={cn("size-4", className)} aria-hidden />
  }
const AlertIcon = icon(Alert02Icon)
const RetryIcon = icon(RefreshIcon)
const SearchIcon = icon(Search01Icon)

/**
 * FAQ: questions grouped by what people are deciding (buying, security, running it), a search that
 * filters as you type and highlights the match, and a person to write to when the answer is not
 * here. The left column stays put while the questions scroll.
 *
 * `loading` while questions are fetched, `empty` a search with no match (with the question passed on
 * to support), `error` when they did not load. Questions are at the top of the file.
 */

type BlockState = "ready" | "loading" | "empty" | "error"

const GROUPS: { name: string; items: [string, string][] }[] = [
  { name: "Buying", items: [
    ["Is there a free plan?", "Yes: 3 agents and 10k tokens a day, for as long as you like. No card to start."],
    ["Can I pay in rupees?", "Yes. Prices show in INR for India, and UPI works at checkout. GST is added and shown on the invoice."],
    ["What happens if I go over my tokens?", "Agents keep running on credits if you have them; if not, they pause and ask you. Nothing is billed without a limit you set."],
  ] },
  { name: "Security", items: [
    ["Do you train on our data?", "No. Prompts, runs and files are yours and are not used to train any model."],
    ["Can an agent act without us?", "Only where you allow it. Anything you mark “Ask” waits in Approvals, and every call is in the audit log."],
  ] },
  { name: "Running it", items: [
    ["Which models can I use?", "Any model with an API: ours, the large providers, or one you host. You can mix them per agent."],
    ["Can we self-host?", "On the Scale plan, the runner can live in your cloud while the dashboard stays with us."],
  ] },
]

function usePreviewState(): BlockState {
  const v = new URLSearchParams(window.location.search).get("state")
  return v === "loading" || v === "empty" || v === "error" ? v : "ready"
}

function Mark({ text, q }: { text: string; q: string }) {
  if (!q) return <>{text}</>
  const i = text.toLowerCase().indexOf(q.toLowerCase())
  if (i < 0) return <>{text}</>
  return <>{text.slice(0, i)}<mark className="rounded-sm bg-foreground/10 text-foreground">{text.slice(i, i + q.length)}</mark>{text.slice(i + q.length)}</>
}

export function Faq({ state = "ready" }: { state?: BlockState }) {
  const [q, setQ] = React.useState(state === "empty" ? "refund policy for annual" : "")
  const [failed, setFailed] = React.useState(state === "error")
  React.useEffect(() => { setQ(state === "empty" ? "refund policy for annual" : ""); setFailed(state === "error") }, [state])

  const groups = GROUPS.map((g) => ({ ...g, items: g.items.filter(([a, b]) => `${a} ${b}`.toLowerCase().includes(q.toLowerCase())) })).filter((g) => g.items.length)

  return (
    <div data-pro className="min-h-svh bg-background px-4 py-14 md:px-8">
      <div className="mx-auto grid max-w-5xl gap-10 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <aside className="md:sticky md:top-14 md:self-start">
          <h1 className="text-3xl font-semibold tracking-tight">Questions</h1>
          <p className="mt-3 text-[14px] text-muted-foreground">The ones teams ask before they buy. Something missing?</p>
          <a href="#" className="mt-6 flex items-center gap-3 rounded-lg border border-border p-3 text-[13px] hover:bg-muted/50">
            <span aria-hidden className="grid size-9 place-items-center rounded-full bg-muted text-xs font-semibold text-muted-foreground">MC</span>
            <span><span className="block font-medium">Write to Maya</span><span className="text-muted-foreground">Answers within a working day</span></span>
          </a>
        </aside>

        <section aria-label="Answers">
          <label className="flex h-10 items-center gap-2 rounded-lg border border-input bg-background px-3 focus-within:ring-3 focus-within:ring-ring/50">
            <SearchIcon className="size-4 text-muted-foreground" /><span className="sr-only">Search questions</span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search questions" className="min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-muted-foreground" />
            {q && <button type="button" onClick={() => setQ("")} className="text-xs text-muted-foreground hover:text-foreground">Clear</button>}
          </label>

          {state === "loading" ? (
            <div aria-busy="true" className="mt-8 space-y-4">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-5 w-full" />)}</div>
          ) : failed ? (
            <div role="alert" className="mt-8 flex items-center gap-3 rounded-lg border border-border px-4 py-3 text-[13px]">
              <AlertIcon className="size-4 text-destructive" /><span className="flex-1">Questions didn't load.</span>
              <Button size="xs" variant="outline" onClick={() => setFailed(false)}><RetryIcon data-icon="inline-start" />Try again</Button>
            </div>
          ) : !groups.length ? (
            <div className="mt-8 rounded-lg border border-dashed border-border px-5 py-8 text-center text-[13.5px]">
              <p>No answer for “{q}” yet.</p>
              <p className="mt-1 text-muted-foreground">Send it as it is, and Maya will reply by email.</p>
              <Button size="sm" variant="outline" className="mt-4">Send this question</Button>
            </div>
          ) : (
            groups.map((g) => (
              <div key={g.name} className="mt-8">
                <h2 className="text-xs font-medium text-muted-foreground">{g.name}</h2>
                <Accordion className="mt-1" defaultValue={q ? g.items.map(([a]) => a) : undefined}>
                  {g.items.map(([a, b]) => (
                    <AccordionItem key={a} value={a}>
                      <AccordionTrigger className="text-[14.5px]"><span><Mark text={a} q={q} /></span></AccordionTrigger>
                      <AccordionContent className="text-[14px] leading-relaxed text-muted-foreground"><Mark text={b} q={q} /></AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            ))
          )}
        </section>
      </div>
    </div>
  )
}

export default function FaqBlock() {
  return <Faq state={usePreviewState()} />
}
