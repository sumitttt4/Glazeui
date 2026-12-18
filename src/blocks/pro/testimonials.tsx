import * as React from "react"
import { Alert02Icon, RefreshIcon, StarIcon } from "@hugeicons/core-free-icons"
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
const Star = icon(StarIcon)

/**
 * Testimonials: three numbers that sum up the proof, then a masonry wall of what people said. Each
 * quote carries a pastel avatar and a small tag for the team it came from; one quote is pulled out
 * on a tinted card so the wall has a place to start. Quotes are at the top of the file.
 *
 * `loading` while quotes are fetched, `empty` before there are any, `error` when they did not load.
 */

type BlockState = "ready" | "loading" | "empty" | "error"
type Tone = "iris" | "fern" | "clay" | "sun" | "ocean"

const STATS = [["12,400+", "teams running agents"], ["2.1M", "approvals answered last month"], ["4.8 / 5", "average rating"]]

const QUOTES: { name: string; role: string; tone: Tone; team: string; text: string; featured?: boolean }[] = [
  { name: "Priya Raman", role: "Head of Support, Northwind", tone: "fern", team: "Support", featured: true, text: "We stopped writing outage emails by hand. The agent drafts them, I read one, and it goes out to everyone affected in their own language." },
  { name: "Daniel Okafor", role: "Staff engineer, Lumen", tone: "iris", team: "Engineering", text: "The approval step is why we trust it. It opens the PR, we read the diff, nothing merges on its own." },
  { name: "Sofia Lopez", role: "Founder, Tidewater", tone: "sun", team: "Founders", text: "It's the first tool where I check the cost page and feel fine about it." },
  { name: "Marcus Chen", role: "RevOps, Brightline", tone: "ocean", team: "Ops", text: "Refunds used to sit in a queue for two days. Now the agent prepares each one, a person approves it, and it's done the same hour. Finance got the audit log for free." },
  { name: "Aisha Bello", role: "PM, Kite", tone: "clay", team: "Product", text: "Model compare settled a two-week argument in an afternoon." },
  { name: "Tom Becker", role: "CTO, Fieldnote", tone: "iris", team: "Engineering", text: "We pointed it at our runbooks and it found three that were out of date before it ran any of them." },
]

function usePreviewState(): BlockState {
  const v = new URLSearchParams(window.location.search).get("state")
  return v === "loading" || v === "empty" || v === "error" ? v : "ready"
}

export function Testimonials({ state = "ready" }: { state?: BlockState }) {
  const [failed, setFailed] = React.useState(state === "error")
  React.useEffect(() => setFailed(state === "error"), [state])

  return (
    <div className="min-h-svh bg-background px-4 py-16 md:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mx-auto max-w-xl text-center">
          <h1 className="font-serif text-4xl tracking-tight md:text-5xl">Loved by the people who answer the pager</h1>
          <p className="mt-4 text-[15px] text-muted-foreground">What teams said after their first month.</p>
        </header>

        <dl className="mt-10 grid divide-y divide-border border-y border-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {STATS.map(([v, l]) => (
            <div key={l} className="py-6 text-center">
              <dt className="sr-only">{l}</dt>
              <dd className="font-serif text-3xl tabular-nums md:text-4xl">{state === "loading" ? <Skeleton className="mx-auto h-9 w-28" /> : v}</dd>
              <dd className="mt-1 text-[13px] text-muted-foreground">{l}</dd>
            </div>
          ))}
        </dl>

        {state === "loading" ? (
          <div aria-busy="true" aria-label="Loading quotes" className="mt-10 columns-1 gap-4 sm:columns-2 lg:columns-3">
            {[180, 140, 220, 160, 200, 150].map((h, i) => <Skeleton key={i} className="mb-4 w-full rounded-xl" style={{ height: h }} />)}
          </div>
        ) : state === "empty" ? (
          <p className="bg-card mt-10 rounded-xl border border-dashed border-border px-6 py-14 text-center text-[13.5px] text-muted-foreground">No quotes yet. Ask your first customers; the wall fills in as they answer.</p>
        ) : failed ? (
          <div role="alert" className="bg-card mt-10 flex flex-col items-center gap-3 rounded-xl border border-border px-6 py-14 text-center">
            <AlertIcon className="text-destructive" />
            <p className="text-[13.5px]">Quotes did not load. The numbers above are still current.</p>
            <Button size="sm" variant="outline" onClick={() => setFailed(false)}><RetryIcon data-icon="inline-start" />Try again</Button>
          </div>
        ) : (
          <div className="mt-10 columns-1 gap-4 sm:columns-2 lg:columns-3">
            {QUOTES.map((q) => <Quote key={q.name} {...q} />)}
          </div>
        )}
      </div>
    </div>
  )
}

function Quote({ name, role, tone, team, text, featured }: (typeof QUOTES)[number]) {
  return (
    <figure
      data-tone={tone}
      className={cn(
        "mb-4 break-inside-avoid rounded-xl border p-5",
        featured ? "border-(--tone-edge) bg-[linear-gradient(160deg,var(--tone-soft),color-mix(in_oklab,var(--tone-edge)_40%,var(--tone-soft)))]" : "bg-card border-border"
      )}
    >
      {featured && <div className="mb-3 flex gap-0.5 text-(--tone-solid)" aria-label="5 stars">{Array.from({ length: 5 }, (_, i) => <Star key={i} className="size-3.5 fill-current" />)}</div>}
      <blockquote className={cn("leading-relaxed", featured ? "font-serif text-xl" : "text-[14px]")}>“{text}”</blockquote>
      <figcaption className="mt-4 flex items-center gap-3">
        <span className="cw-tone-soft grid size-8 place-items-center rounded-full border text-xs font-semibold" aria-hidden>{name.split(" ").map((p) => p[0]).join("")}</span>
        <span className="min-w-0 flex-1">
          <span className="block text-[13px] font-medium">{name}</span>
          <span className="block truncate text-xs text-muted-foreground">{role}</span>
        </span>
        <span className="cw-tone-soft rounded-full border px-2 py-0.5 text-[11px] font-medium">{team}</span>
      </figcaption>
    </figure>
  )
}

export default function TestimonialsBlock() {
  return <Testimonials state={usePreviewState()} />
}
