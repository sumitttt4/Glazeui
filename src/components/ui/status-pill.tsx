"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { TextMorph } from "@/components/ui/text-morph"

export type PillStatus = "waiting" | "working" | "done" | "attention" | "failed"

const TONE: Record<PillStatus, string | undefined> = { waiting: undefined, working: undefined, done: "fern", attention: "sun", failed: "clay" }
const MARK = { done: "M5.1 8.3 7.2 10.4 11 6", attention: "M8 4.9V8.4M8 11v.01", failed: "M5.9 5.9 10.1 10.1M10.1 5.9 5.9 10.1" }

const css = `
[data-slot=status-pill]{--pill-ease:cubic-bezier(.22,1,.36,1)}
[data-slot=status-pill] [data-arc]{transform-origin:8px 8px;transform:rotate(-90deg);stroke-dasharray:1 1;stroke-dashoffset:0;transition:stroke-dashoffset .3s var(--pill-ease),opacity .2s}
[data-slot=status-pill][data-status=working] [data-arc]{stroke-dashoffset:.72;animation:pill-turn .9s linear infinite}
[data-slot=status-pill][data-status=waiting] [data-arc]{opacity:0}
[data-slot=status-pill] [data-disc]{transform-origin:8px 8px;transition:transform .32s .08s var(--pill-ease)}
[data-slot=status-pill]:is([data-status=waiting],[data-status=working]) [data-disc]{transform:scale(0);transition-delay:0s}
[data-slot=status-pill] [data-mark]{stroke-dasharray:1 1;animation:pill-draw .3s .2s ease-out both}
@keyframes pill-turn{to{transform:rotate(270deg)}}
@keyframes pill-draw{from{stroke-dashoffset:1;opacity:0}1%{opacity:1}to{stroke-dashoffset:0}}
@media (prefers-reduced-motion:reduce){
[data-slot=status-pill] :is([data-disc],[data-mark]){transition:none;animation:none}
[data-slot=status-pill][data-status=working] [data-arc]{animation-duration:3s}}
`

/**
 * How one thing is going, in one pill that changes in place: the ring it turns closes and fills when the
 * answer is in, the words that stay keep still, and the width follows. It is grey while nothing is asked
 * of you, and takes a colour over its whole surface only for "attention" and "failed".
 *
 * Work that ends right after it starts would only flicker, so "working" is shown for at least `hold`
 * milliseconds. It is sized in em: set the text size and the rest follows.
 */
function StatusPill({
  status,
  children,
  hold = 500,
  className,
  ...props
}: Omit<React.ComponentProps<"span">, "children"> & {
  status: PillStatus
  children: string
  /** The shortest time "working" is on screen, in milliseconds. */
  hold?: number
}) {
  const [shown, setShown] = React.useState({ status, text: children })
  const since = React.useRef(0)
  React.useEffect(() => {
    if (shown.status === "working") since.current = Date.now()
  }, [shown.status])
  React.useEffect(() => {
    if (shown.status === status && shown.text === children) return
    const next = () => setShown({ status, text: children })
    const left = shown.status === "working" && status !== "working" ? since.current + hold - Date.now() : 0
    if (left <= 0) return next()
    const timer = setTimeout(next, left)
    return () => clearTimeout(timer)
  }, [status, children, hold, shown])

  const { status: now, text } = shown
  const asks = now === "attention" || now === "failed"
  return (
    <span
      data-slot="status-pill"
      data-status={now}
      data-tone={TONE[now]}
      role="status"
      className={cn(
        "inline-flex h-[2.15em] max-w-full items-center gap-[.5em] rounded-full pr-[.85em] pl-[.55em] align-middle text-[13px] font-medium whitespace-nowrap ring-1 ring-inset transition-[background-color,color,box-shadow] duration-300 motion-reduce:transition-none",
        asks ? "bg-(--tone-soft) text-(--tone-ink) ring-(--tone-edge)" : "bg-card text-foreground ring-border",
        now === "waiting" && "text-muted-foreground",
        className
      )}
      {...props}
    >
      <svg viewBox="0 0 16 16" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={cn("size-[1.25em] shrink-0 transition-colors duration-300", now === "waiting" || now === "working" ? "text-muted-foreground" : "text-(--tone-solid)")}>
        <circle cx="8" cy="8" r="6.1" stroke="currentColor" className="opacity-25" />
        <circle data-arc cx="8" cy="8" r="6.1" pathLength={1} stroke="currentColor" />
        <circle data-disc cx="8" cy="8" r="7" fill="currentColor" />
        {now !== "waiting" && now !== "working" && <path key={now} data-mark pathLength={1} d={MARK[now]} className="stroke-(--tone-on)" />}
      </svg>
      <TextMorph className="min-w-0">{text}</TextMorph>
      <style href="status-pill" precedence="default">{css}</style>
    </span>
  )
}

export { StatusPill }
