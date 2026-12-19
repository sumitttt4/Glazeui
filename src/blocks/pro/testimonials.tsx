import * as React from "react"
import { Alert02Icon, RefreshIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"

import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { LIGHT_STAGES, stageAccent } from "@/studies/light/stages"

type IconProps = { className?: string }
const icon = (svg: IconSvgElement) =>
  function Icon({ className }: IconProps) {
    return <HugeiconsIcon icon={svg} strokeWidth={1.6} className={cn("size-4", className)} aria-hidden />
  }
const AlertIcon = icon(Alert02Icon)
const RetryIcon = icon(RefreshIcon)

/**
 * Testimonials: one customer at a time, and each one with the number that changed for them. The
 * quote on the left; on the right their before and after on a glass card over Kolam, the filament
 * study. The people along the bottom switch between them, so the proof is a choice, not a wall.
 *
 * `loading` while stories are fetched, `empty` before there are any, `error` when they did not
 * load. Stories are at the top of the file.
 */

type BlockState = "ready" | "loading" | "empty" | "error"
type Tone = "iris" | "fern" | "clay" | "sun" | "ocean"

const STORIES: { name: string; role: string; company: string; tone: Tone; quote: string; metric: string; before: string; after: string; note: string }[] = [
  { name: "Priya Raman", role: "Head of Support", company: "Northwind", tone: "fern", quote: "We stopped writing outage emails by hand. The agent drafts them, I read one, and it goes to everyone affected in their own language.", metric: "Time to tell affected customers", before: "6 h", after: "20 min", note: "Across 4 incidents since September" },
  { name: "Marcus Chen", role: "RevOps", company: "Brightline", tone: "ocean", quote: "Refunds used to sit in a queue. Now each one is prepared, a person approves it, and finance gets the audit log without asking.", metric: "Refund turnaround", before: "2 days", after: "1 hour", note: "1,920 refunds, every one approved by a person" },
  { name: "Daniel Okafor", role: "Staff engineer", company: "Lumen", tone: "iris", quote: "The approval step is why we trust it. It opens the PR, we read the diff, and nothing merges on its own.", metric: "Regressions fixed by the agent", before: "0", after: "31", note: "In the first quarter, all reviewed before merge" },
  { name: "Sofia Lopez", role: "Founder", company: "Tidewater", tone: "sun", quote: "It's the first tool where I open the cost page and feel fine about what I see.", metric: "Support cost per ticket", before: "$4.10", after: "$0.62", note: "Same team, same ticket volume" },
]

const KOLAM = LIGHT_STAGES.find((s) => s.slug === "kolam")!

function usePreviewState(): BlockState {
  const v = new URLSearchParams(window.location.search).get("state")
  return v === "loading" || v === "empty" || v === "error" ? v : "ready"
}

const initials = (n: string) => n.split(" ").map((p) => p[0]).join("")

export function Testimonials({ state = "ready" }: { state?: BlockState }) {
  const [i, setI] = React.useState(0)
  const [failed, setFailed] = React.useState(state === "error")
  React.useEffect(() => { setFailed(state === "error"); setI(0) }, [state])
  const s = STORIES[i]

  return (
    <div data-pro className="min-h-svh bg-background px-4 py-16 md:px-8">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">What changed for them</h1>

        {state === "loading" ? (
          <div aria-busy="true" aria-label="Loading stories" className="mt-10 grid gap-8 lg:grid-cols-2">
            <div className="space-y-3"><Skeleton className="h-6 w-full" /><Skeleton className="h-6 w-11/12" /><Skeleton className="h-6 w-2/3" /><Skeleton className="mt-6 h-10 w-48" /></div>
            <Skeleton className="aspect-[4/3] rounded-2xl" />
          </div>
        ) : state === "empty" ? (
          <p className="mt-10 rounded-xl border border-dashed border-border px-6 py-14 text-center text-[13.5px] text-muted-foreground">No stories yet. They appear here once a customer agrees to share theirs.</p>
        ) : failed ? (
          <div role="alert" className="mt-10 flex flex-col items-center gap-3 rounded-xl border border-border px-6 py-14 text-center">
            <AlertIcon className="text-destructive" />
            <p className="text-[13.5px]">Stories did not load.</p>
            <Button size="sm" variant="outline" onClick={() => setFailed(false)}><RetryIcon data-icon="inline-start" />Try again</Button>
          </div>
        ) : (
          <>
            <div className="mt-10 grid items-center gap-10 lg:grid-cols-2">
              <figure key={s.name} className="animate-in fade-in duration-300">
                <blockquote className="text-2xl leading-snug tracking-tight text-balance md:text-[28px]">“{s.quote}”</blockquote>
                <figcaption className="mt-6 text-[14px]"><span className="font-medium">{s.name}</span><span className="text-muted-foreground"> · {s.role}, {s.company}</span></figcaption>
              </figure>

              <div className={cn("relative isolate overflow-hidden rounded-2xl", KOLAM.dark && "dark")}>
                <div aria-hidden className="absolute inset-0 -z-10 saturate-[.5]"><KOLAM.Art still className="size-full" /></div>
          <div aria-hidden className="absolute inset-0 -z-10 bg-background/45" />
                <div data-material="glass" style={stageAccent(KOLAM)} className="flex aspect-[4/3] items-center justify-center p-8">
                  <div key={s.name} className="glass-panel w-full max-w-sm rounded-xl p-5 text-foreground animate-in fade-in zoom-in-95 duration-300">
                    <p className="text-xs text-muted-foreground">{s.company} · {s.metric}</p>
                    <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-end gap-3">
                      <div><p className="text-xs text-muted-foreground">Before</p><p className="mt-1 text-2xl tabular-nums text-muted-foreground line-through decoration-1">{s.before}</p></div>
                      <span aria-hidden className="pb-2 text-muted-foreground">→</span>
                      <div><p className="text-xs text-muted-foreground">With agents</p><p className="mt-1 text-4xl font-semibold tracking-tight tabular-nums">{s.after}</p></div>
                    </div>
                    <p className="mt-4 border-t border-border pt-3 text-xs text-muted-foreground">{s.note}</p>
                  </div>
                </div>
              </div>
            </div>

            <div role="tablist" aria-label="Customers" className="mt-12 flex flex-wrap gap-2 border-t border-border pt-6">
              {STORIES.map((p, k) => (
                <button key={p.name} type="button" role="tab" aria-selected={k === i} onClick={() => setI(k)}
                  className={cn("flex items-center gap-2.5 rounded-full border py-1 pr-3.5 pl-1 text-[13px] transition-colors", k === i ? "border-foreground/30 bg-muted" : "border-transparent text-muted-foreground hover:text-foreground")}>
                  <Avatar aria-hidden className="size-7"><AvatarFallback className="text-[10.5px] font-medium text-foreground">{initials(p.name)}</AvatarFallback></Avatar>
                  {p.company}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default function TestimonialsBlock() {
  return <Testimonials state={usePreviewState()} />
}
