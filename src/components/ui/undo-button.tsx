"use client"

import * as React from "react"
import { CheckIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

/**
 * Acts at once, then gives a few seconds to take it back, in the same place. No "Are you sure?".
 * `onAct` runs on the press, `onUndo` if it is pressed again, and `onCommit` once the time is up:
 * do what can't be reversed there. The clock waits while the tab is out of sight.
 */
function UndoButton({
  children,
  done = "Done",
  undo = "Undo",
  seconds = 6,
  onAct,
  onUndo,
  onCommit,
  className,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "onClick" | "loading"> & {
  /** Said for a moment once it can't be taken back. */
  done?: string
  undo?: string
  seconds?: number
  onAct?: () => void
  onUndo?: () => void
  onCommit?: () => void
}) {
  const [stage, setStage] = React.useState<"rest" | "open" | "done">("rest")
  const [away, setAway] = React.useState(false)
  const left = React.useRef(0)
  const commit = React.useRef(onCommit)
  commit.current = onCommit
  const open = React.useRef(false)
  open.current = stage === "open"

  React.useEffect(() => {
    const look = () => setAway(document.hidden)
    document.addEventListener("visibilitychange", look)
    return () => document.removeEventListener("visibilitychange", look)
  }, [])

  React.useEffect(() => {
    if (stage === "done") {
      const timer = setTimeout(() => setStage("rest"), 1600)
      return () => clearTimeout(timer)
    }
    if (stage !== "open" || away) return
    const from = Date.now()
    const timer = setTimeout(() => {
      open.current = false
      setStage("done")
      commit.current?.()
    }, left.current)
    return () => {
      clearTimeout(timer)
      left.current -= Date.now() - from
    }
  }, [stage, away])

  // Leaving the page is not taking it back.
  React.useEffect(() => () => void (open.current && commit.current?.()), [])

  function press() {
    if (stage === "open") {
      setStage("rest")
      onUndo?.()
    } else if (stage === "rest") {
      left.current = seconds * 1000
      setStage("open")
      onAct?.()
    }
  }

  const face = (shown: boolean) => cn("col-start-1 row-start-1 inline-flex items-center justify-center gap-1.5 transition-[opacity,translate,visibility] duration-200 ease-out motion-reduce:transition-none", !shown && "invisible opacity-0")
  return (
    <>
      <Button data-slot="undo-button" data-stage={stage} className={cn("grid", className)} onClick={press} {...props}>
        {/* All three are always there, so the button is as wide as the widest and never changes size. */}
        <span className={cn(face(stage === "rest"), stage !== "rest" && "-translate-y-1.5")}>{children}</span>
        <span className={cn(face(stage === "open"), stage === "rest" && "translate-y-1.5", stage === "done" && "-translate-y-1.5")}>
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden className="size-4 -rotate-90">
            <circle cx="8" cy="8" r="6" className="opacity-20" />
            {stage === "open" && (
              <circle cx="8" cy="8" r="6" pathLength={1} strokeDasharray="1 1" style={{ animation: `undo-drain ${seconds}s linear both`, animationPlayState: away ? "paused" : "running" }} />
            )}
          </svg>
          {undo}
        </span>
        <span className={cn(face(stage === "done"), stage !== "done" && "translate-y-1.5")}>
          <CheckIcon />
          {done}
        </span>
        <style href="undo-button" precedence="default">{"@keyframes undo-drain{to{stroke-dashoffset:1}}"}</style>
      </Button>
      <span className="sr-only" aria-live="polite">{stage === "open" ? `${undo} is available for ${seconds} seconds.` : stage === "done" ? done : ""}</span>
    </>
  )
}

export { UndoButton }
