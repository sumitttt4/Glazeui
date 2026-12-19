import * as React from "react"
import { Alert02Icon, ArrowUp01Icon, RefreshIcon, ThumbsUpIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"

import { cn } from "@/lib/utils"
import { AnimatedNumber } from "@/components/ui/animated-number"
import { Button } from "@/components/ui/button"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import { StreamingText } from "@/components/ui/streaming-text"

type IconProps = { className?: string }
const icon = (svg: IconSvgElement) =>
  function Icon({ className }: IconProps) {
    return <HugeiconsIcon icon={svg} strokeWidth={1.6} className={cn("size-4", className)} aria-hidden />
  }
const AlertIcon = icon(Alert02Icon)
const SendIcon = icon(ArrowUp01Icon)
const RetryIcon = icon(RefreshIcon)
const VoteIcon = icon(ThumbsUpIcon)

/**
 * Model compare: one prompt sent to three models at once, their answers side by side. Each column
 * says how fast its answer came, how long it was and what it cost, and one can be marked the better
 * answer.
 *
 * `loading` is the wait for the first token, `empty` is before a prompt, `error` is one model
 * failing while the others answer. The answers are set sentences at the top of the file, streamed
 * in where your models would stream.
 */

type BlockState = "ready" | "loading" | "empty" | "error"

type Model = { id: string; name: string; provider: string; color: string; answer: string; ms: number; tokens: number; cost: number }

const PROMPT = "Explain why a hash map lookup is O(1) on average, in two sentences."

const MODELS: Model[] = [
  { id: "aurora-pro", name: "Aurora Pro", provider: "Glaze Labs", color: "oklch(0.54 0.22 277)", ms: 1840, tokens: 74, cost: 0.0011,
    answer: "A hash function turns the key into an index, so the map jumps straight to one bucket instead of scanning every entry. As long as keys spread evenly and the table grows before it fills, each bucket holds only a few items, so the work stays constant on average." },
  { id: "aurora-flash", name: "Aurora Flash", provider: "Glaze Labs", color: "oklch(0.6 0.2 300)", ms: 620, tokens: 51, cost: 0.0002,
    answer: "The key is hashed straight to a bucket, so there is no search. Buckets stay short when the table resizes, which keeps lookups constant on average." },
  { id: "nimbus-4", name: "Nimbus 4", provider: "Open Weights", color: "oklch(0.55 0.15 165)", ms: 1120, tokens: 63, cost: 0.0004,
    answer: "Hashing maps each key to a slot in one step. Collisions are rare when the load factor is kept low, so on average only one or two comparisons are needed." },
]

function usePreviewState(): BlockState {
  const v = new URLSearchParams(window.location.search).get("state")
  return v === "loading" || v === "empty" || v === "error" ? v : "ready"
}

export function ModelCompare({ state = "ready" }: { state?: BlockState }) {
  const [prompt, setPrompt] = React.useState(state === "empty" ? "" : PROMPT)
  const [sent, setSent] = React.useState(state === "empty" ? "" : PROMPT)
  const [run, setRun] = React.useState(0)
  const [vote, setVote] = React.useState<string | null>(null)
  const [failed, setFailed] = React.useState<string | null>(state === "error" ? "nimbus-4" : null)

  React.useEffect(() => {
    setPrompt(state === "empty" ? "" : PROMPT)
    setSent(state === "empty" ? "" : PROMPT)
    setFailed(state === "error" ? "nimbus-4" : null)
    setVote(null)
  }, [state])

  const send = (e: React.FormEvent) => {
    e.preventDefault()
    if (!prompt.trim()) return
    setSent(prompt.trim())
    setVote(null)
    setRun((r) => r + 1)
  }

  const fastest = Math.min(...MODELS.filter((m) => m.id !== failed).map((m) => m.ms))

  return (
    <div data-pro className="flex min-h-svh items-start justify-center bg-background p-4 md:p-8">
      <div className="bg-card flex w-full max-w-6xl flex-col overflow-hidden rounded-xl border border-border">
        <form onSubmit={send} className="flex items-center gap-2 border-b border-border p-3">
          <label htmlFor="compare-prompt" className="sr-only">Prompt</label>
          <input
            id="compare-prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask all three models the same thing"
            className="h-9 min-w-0 flex-1 rounded-md bg-transparent px-2 text-[13.5px] outline-none placeholder:text-muted-foreground"
          />
          <span className="hidden text-xs text-muted-foreground sm:inline">3 models</span>
          <Button type="submit" size="icon-sm" aria-label="Send to all" disabled={!prompt.trim()}><SendIcon /></Button>
        </form>

        {!sent ? (
          <Empty className="min-h-[360px]">
            <EmptyHeader>
              <EmptyMedia variant="icon"><VoteIcon /></EmptyMedia>
              <EmptyTitle>Compare answers side by side</EmptyTitle>
              <EmptyDescription>Write a prompt above. It goes to every model at once, and you can mark the answer you would ship.</EmptyDescription>
            </EmptyHeader>
            <div className="flex flex-wrap justify-center gap-2">
              {["Summarise this changelog for customers", "Write a SQL query for weekly active users", PROMPT].map((s) => (
                <Button key={s} size="sm" variant="outline" onClick={() => setPrompt(s)}>{s.length > 42 ? s.slice(0, 40) + "…" : s}</Button>
              ))}
            </div>
          </Empty>
        ) : (
          <div className="grid min-h-[360px] divide-y divide-border md:grid-cols-3 md:divide-x md:divide-y-0">
            {MODELS.map((m) => (
              <Column
                key={`${m.id}-${run}`}
                model={m}
                loading={state === "loading"}
                failed={failed === m.id}
                fastest={m.ms === fastest}
                chosen={vote === m.id}
                onVote={() => setVote(vote === m.id ? null : m.id)}
                onRetry={() => setFailed(null)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function Column({ model, loading, failed, fastest, chosen, onVote, onRetry }: {
  model: Model; loading: boolean; failed: boolean; fastest: boolean; chosen: boolean; onVote: () => void; onRetry: () => void
}) {
  const [done, setDone] = React.useState(false)
  return (
    <section aria-label={model.name} className={cn("flex flex-col p-4 transition-colors", chosen && "bg-muted/50")}>
      <header className="flex items-center gap-2">
        <span className="size-2 rounded-full" style={{ background: model.color }} aria-hidden />
        <h2 className="text-[13px] font-medium">{model.name}</h2>
        <span className="text-xs text-muted-foreground">{model.provider}</span>
        {fastest && !loading && !failed && <span className="ml-auto rounded-sm bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">Fastest</span>}
      </header>

      <div className="mt-4 flex-1 text-[13.5px] leading-relaxed">
        {loading ? (
          <div aria-busy="true" className="space-y-2"><Skeleton className="h-3 w-full" /><Skeleton className="h-3 w-11/12" /><Skeleton className="h-3 w-4/6" /></div>
        ) : failed ? (
          <div role="alert" className="flex flex-col items-start gap-3 rounded-md border border-border p-3 text-xs">
            <span className="flex items-center gap-1.5 font-medium text-destructive"><AlertIcon className="size-3.5" />Rate limited</span>
            <span className="text-muted-foreground">Nimbus 4 refused the request: 60 per minute used. The other answers are unaffected.</span>
            <Button size="xs" variant="outline" onClick={onRetry}><RetryIcon data-icon="inline-start" />Try again</Button>
          </div>
        ) : (
          <StreamingText text={model.answer} speed={Math.max(12, Math.round(40000 / model.ms))} onDone={() => setDone(true)} />
        )}
      </div>

      <footer className="mt-5 flex items-center gap-3 border-t border-border pt-3 text-xs text-muted-foreground">
        <dl className="flex gap-3 tabular-nums">
          <div><dt className="sr-only">Time</dt><dd>{loading || failed ? "–" : <><AnimatedNumber value={model.ms / 1000} format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }} />s</>}</dd></div>
          <div><dt className="sr-only">Tokens</dt><dd>{loading || failed ? "–" : <><AnimatedNumber value={model.tokens} /> tok</>}</dd></div>
          <div><dt className="sr-only">Cost</dt><dd>{loading || failed ? "–" : <AnimatedNumber value={model.cost} format={{ style: "currency", currency: "USD", minimumFractionDigits: 4 }} />}</dd></div>
        </dl>
        <Button
          size="xs"
          variant={chosen ? "secondary" : "ghost"}
          className="ml-auto"
          aria-pressed={chosen}
          disabled={loading || failed || !done}
          onClick={onVote}
        >
          <VoteIcon data-icon="inline-start" />{chosen ? "Preferred" : "Prefer"}
        </Button>
      </footer>
    </section>
  )
}

export default function ModelCompareBlock() {
  return <ModelCompare state={usePreviewState()} />
}
