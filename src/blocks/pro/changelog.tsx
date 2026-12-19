import * as React from "react"
import { Alert02Icon, RefreshIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

type IconProps = { className?: string }
const icon = (svg: IconSvgElement) =>
  function Icon({ className }: IconProps) {
    return <HugeiconsIcon icon={svg} strokeWidth={1.6} className={cn("size-4", className)} aria-hidden />
  }
const AlertIcon = icon(Alert02Icon)
const RetryIcon = icon(RefreshIcon)

/**
 * Changelog: releases down a single line, newest first. Dates and versions hang in the margin so
 * the eye can run down them; each release is a title, a paragraph and the list of what changed,
 * marked new, better or fixed. Only "new" carries the accent, so the things worth trying stand out.
 *
 * `loading` while releases are fetched, `empty` when a filter matches nothing, `error` when they did
 * not load. Releases are at the top of the file.
 */

type BlockState = "ready" | "loading" | "empty" | "error"
type Kind = "new" | "better" | "fixed"

const RELEASES: { version: string; date: string; title: string; body: string; items: [Kind, string][] }[] = [
  { version: "2.4", date: "Dec 16, 2026", title: "Approvals on your phone", body: "Approve or deny from a notification, with the exact call in front of you. Nothing about what is allowed has changed.",
    items: [["new", "Push approvals on iOS and Android"], ["better", "Approvals show the diff for pull requests"], ["fixed", "Denied calls no longer retry after an hour"]] },
  { version: "2.3", date: "Dec 2, 2026", title: "Eval runs in CI", body: "Run your eval set on every pull request that changes a prompt, and block the merge if a case regresses.",
    items: [["new", "GitHub check for eval runs"], ["new", "Compare any two prompt versions"], ["better", "Eval runs are 40% cheaper with cached cases"]] },
  { version: "2.2", date: "Nov 18, 2026", title: "Usage meters", body: "Count any event your app sends and bill on it. Meters sit next to your plans, so a price change is one edit.",
    items: [["new", "Meters for any event"], ["fixed", "Usage page time zone matches the workspace"], ["fixed", "CSV export kept cents as floats"]] },
]
const KIND: Record<Kind, string> = { new: "New", better: "Better", fixed: "Fixed" }

function usePreviewState(): BlockState {
  const v = new URLSearchParams(window.location.search).get("state")
  return v === "loading" || v === "empty" || v === "error" ? v : "ready"
}

export function Changelog({ state = "ready" }: { state?: BlockState }) {
  const [kind, setKind] = React.useState<"all" | Kind>("all")
  const [failed, setFailed] = React.useState(state === "error")
  React.useEffect(() => { setFailed(state === "error"); setKind("all") }, [state])

  const releases = (state === "empty" ? [] : RELEASES)
    .map((r) => ({ ...r, items: r.items.filter(([k]) => kind === "all" || k === kind) }))
    .filter((r) => r.items.length)

  return (
    <div data-pro className="min-h-svh bg-background px-4 py-14 md:px-8">
      <div className="mx-auto max-w-3xl">
        <header className="flex flex-wrap items-end gap-4">
          <div className="mr-auto">
            <h1 className="text-3xl font-semibold tracking-tight">Changelog</h1>
            <p className="mt-2 text-[14px] text-muted-foreground">What shipped, every other Tuesday.</p>
          </div>
          <div role="radiogroup" aria-label="Show" className="flex rounded-md border border-border p-0.5 text-xs">
            {(["all", "new", "better", "fixed"] as const).map((k) => (
              <button key={k} type="button" role="radio" aria-checked={kind === k} onClick={() => setKind(k)}
                className={cn("rounded px-2.5 py-1", kind === k ? "bg-muted font-medium" : "text-muted-foreground hover:text-foreground")}>{k === "all" ? "All" : KIND[k]}</button>
            ))}
          </div>
        </header>

        {state === "loading" ? (
          <div aria-busy="true" className="mt-12 space-y-12">{[0, 1].map((i) => <div key={i} className="grid gap-6 md:grid-cols-[8rem_1fr]"><Skeleton className="h-4 w-20" /><div className="space-y-3"><Skeleton className="h-5 w-1/2" /><Skeleton className="h-3 w-full" /><Skeleton className="h-3 w-5/6" /></div></div>)}</div>
        ) : failed ? (
          <div role="alert" className="mt-12 flex items-center gap-3 rounded-lg border border-border px-4 py-3 text-[13px]">
            <AlertIcon className="size-4 text-destructive" /><span className="flex-1">The changelog didn't load.</span>
            <Button size="xs" variant="outline" onClick={() => setFailed(false)}><RetryIcon data-icon="inline-start" />Try again</Button>
          </div>
        ) : !releases.length ? (
          <p className="mt-12 rounded-lg border border-dashed border-border px-4 py-10 text-center text-[13.5px] text-muted-foreground">
            {state === "empty" ? "Nothing released yet. The first entry lands with 1.0." : `No ${KIND[kind as Kind].toLowerCase()} items in recent releases.`}
          </p>
        ) : (
          <ol className="mt-12">
            {releases.map((r, i) => (
              <li key={r.version} className="relative grid gap-3 pb-12 md:grid-cols-[8rem_1fr] md:gap-8">
                <div className="text-[13px] md:pt-0.5 md:text-right">
                  <p className="font-medium tabular-nums">{r.version}</p>
                  <p className="text-muted-foreground">{r.date}</p>
                </div>
                <div className="relative border-border md:border-l md:pl-8">
                  <span aria-hidden className={cn("absolute top-1.5 -left-[4.5px] hidden size-2 rounded-full md:block", i === 0 ? "bg-foreground" : "bg-border")} />
                  <h2 className="text-lg font-semibold tracking-tight">{r.title}</h2>
                  <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">{r.body}</p>
                  <ul className="mt-4 space-y-2 text-[13.5px]">
                    {r.items.map(([k, text]) => (
                      <li key={text} className="flex items-baseline gap-3">
                        <span data-tone="iris" className={cn("w-12 shrink-0 text-xs", k === "new" ? "font-medium text-(--tone-ink)" : "text-muted-foreground")}>{KIND[k]}</span>
                        {text}
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  )
}

export default function ChangelogBlock() {
  return <Changelog state={usePreviewState()} />
}
