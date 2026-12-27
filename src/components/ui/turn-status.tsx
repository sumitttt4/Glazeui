import * as React from "react"
import { ChevronRight, CircleAlert } from "lucide-react"

import { cn } from "@/lib/utils"
import { RollingNumber, StatusGlyph, type Activity, type Figure } from "@/components/ui/status-glyph"

/** 8 → "8s", 75 → "1m 15s", 3700 → "1h 1m". */
function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${seconds % 60}s`
  return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`
}

/** Whole seconds since a moment, counted for as long as the caller is mounted. */
function useElapsed(since: number | undefined): number {
  const [now, setNow] = React.useState(() => Date.now())
  React.useEffect(() => {
    if (since === undefined) return
    const tick = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(tick)
  }, [since])
  return since === undefined ? 0 : Math.max(0, Math.floor((now - since) / 1000))
}

/**
 * The line a turn ends on for as long as it is going: that it is going (the
 * glyph), what it is doing this moment (the words, with a slow glint across
 * them), for how long, and about how much it has written. It is there from
 * the first moment to the last, whatever else comes and goes above it.
 *
 * Given children, the line is a button, and opens to show them: the calls
 * of the step in hand.
 *
 * Given an `error`, the clock stops, the line says what went wrong and `onRetry` offers another go.
 *
 * Nothing is said of the time until there is a second of it: "0s" is a
 * figure about nothing.
 */
function TurnStatus({
  activity = "thinking",
  figure,
  label,
  since,
  tokens = 0,
  trailing,
  error,
  onRetry,
  children,
  className,
}: {
  activity?: Activity
  /** One figure alone, instead of the activity's own; see StatusGlyph. */
  figure?: Figure
  /** What is being done, in a few words. Left out, only the glyph and the figures show. */
  label?: string
  /** When the turn began, in milliseconds since the epoch. */
  since?: number
  /** Tokens written so far; the count climbs to each new value. */
  tokens?: number
  /** Said after the line and apart from it: how many background tasks are running, say. */
  trailing?: React.ReactNode
  /** Why the turn stopped, in place of the label. */
  error?: string
  onRetry?: () => void
  children?: React.ReactNode
  className?: string
}) {
  const [open, setOpen] = React.useState(false)
  const running = useElapsed(error ? undefined : since)
  // The time it failed at, kept from the first draw that says so.
  const stopped = React.useRef<number>(undefined)
  if (!error) stopped.current = undefined
  else if (stopped.current === undefined && since !== undefined) stopped.current = Math.max(0, Math.floor((Date.now() - since) / 1000))
  const elapsed = error ? (stopped.current ?? 0) : running
  const opens = Boolean(children)

  const line = (
    <>
      {error ? <CircleAlert aria-hidden className="size-4 shrink-0 text-destructive" /> : <StatusGlyph activity={activity} figure={figure} className="text-foreground/85" />}
      {error ? <span className="truncate text-foreground">{error}</span> : label && <span className="status-shimmer truncate">{label}</span>}
      <span className="flex shrink-0 items-center gap-1 text-muted-foreground/80 tabular-nums">
        {elapsed >= 1 && (error ? `after ${formatDuration(elapsed)}` : formatDuration(elapsed))}
        {tokens > 0 && (
          <>
            {elapsed >= 1 && <span>·</span>}
            <RollingNumber value={tokens} />
            <span>tokens</span>
          </>
        )}
      </span>
    </>
  )

  return (
    <div data-slot="turn-status" className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex h-5 max-w-full items-center gap-1.5">
        {opens ? (
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
            className="flex w-fit max-w-full items-center gap-2 text-[12.5px] text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:text-foreground"
          >
            <span role="status" className="flex min-w-0 items-center gap-2">{line}</span>
            <ChevronRight aria-hidden className={cn("size-3.5 shrink-0 transition-transform", open && "rotate-90")} />
          </button>
        ) : (
          <div role="status" className="flex w-fit max-w-full items-center gap-2 text-[12.5px] text-muted-foreground">
            {line}
          </div>
        )}
        {error && onRetry && (
          <button type="button" onClick={onRetry} className="ml-1 h-6 shrink-0 cursor-pointer rounded-md px-1.5 text-[12.5px] font-medium text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors outline-none hover:bg-foreground/6 hover:decoration-foreground focus-visible:ring-2 focus-visible:ring-ring/60">
            Try again
          </button>
        )}
        {trailing}
      </div>
      {open && children}
    </div>
  )
}

export { TurnStatus, formatDuration, useElapsed }
