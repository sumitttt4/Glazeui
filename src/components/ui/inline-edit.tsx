"use client"

import * as React from "react"
import { CheckIcon } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * Text you edit where it stands. The words themselves are the target, not a pencil beside them, and
 * nothing moves when it turns into a field. Enter or leaving saves, Escape puts back what was there.
 * If `onSave` fails, what you typed stays, with the reason under it.
 */
function InlineEdit({
  value,
  onSave,
  label,
  placeholder = "Add text",
  validate,
  className,
}: {
  value: string
  /** Give back a promise and it waits for it. Throw, and the message is shown. */
  onSave: (value: string) => void | Promise<void>
  /** What is being edited, for screen readers: "Project name". */
  label: string
  placeholder?: string
  /** A reason not to accept it, or nothing. */
  validate?: (value: string) => string | undefined
  /** Set the text's size here; the field takes it too. */
  className?: string
}) {
  const [draft, setDraft] = React.useState<string | null>(null)
  const [stage, setStage] = React.useState<"rest" | "saving" | "saved">("rest")
  const [error, setError] = React.useState<string>()
  const words = React.useRef<HTMLButtonElement>(null)
  const errorId = React.useId()
  // Only the keyboard gets its place back: after a click elsewhere, focus belongs there.
  const back = React.useRef(false)

  React.useEffect(() => {
    if (draft === null && back.current) {
      back.current = false
      words.current?.focus()
    }
  }, [draft])
  React.useEffect(() => {
    if (stage !== "saved") return
    const timer = setTimeout(() => setStage("rest"), 1400)
    return () => clearTimeout(timer)
  }, [stage])

  function leave() {
    setDraft(null)
    setError(undefined)
  }
  async function save() {
    if (draft === null || stage === "saving") return
    const next = draft.trim()
    if (next === value) return leave()
    const reason = validate?.(next)
    if (reason) return setError(reason)
    setStage("saving")
    setError(undefined)
    try {
      await onSave(next)
      setStage("saved")
      leave()
    } catch (problem) {
      setStage("rest")
      setError(problem instanceof Error && problem.message ? problem.message : "It wasn't saved. Press Enter to try again.")
    }
  }

  const box = "col-start-1 row-start-1 min-w-0 rounded-md px-1.5 py-0.5"
  return (
    <span data-slot="inline-edit" data-stage={stage} className={cn("relative -mx-1.5 inline-flex max-w-full flex-col items-start", className)}>
      <span className="flex max-w-full items-center gap-1.5">
        <span className="grid max-w-full min-w-0">
          {draft === null ? (
            <button
              ref={words}
              type="button"
              aria-label={`${label}: ${value || placeholder}. Edit`}
              onClick={() => setDraft(value)}
              className={cn(box, "cursor-text truncate text-left underline decoration-transparent decoration-dotted underline-offset-4 transition-colors outline-none hover:bg-foreground/6 hover:decoration-foreground/40 focus-visible:ring-3 focus-visible:ring-ring/50", !value && "text-muted-foreground")}
            >
              {value || placeholder}
            </button>
          ) : (
            <>
              {/* Holds the width: the field is as wide as its own words. */}
              <span aria-hidden className={cn(box, "invisible overflow-hidden whitespace-pre")}>{draft || placeholder} </span>
              <input
                autoFocus
                size={1}
                aria-label={label}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? errorId : undefined}
                value={draft}
                placeholder={placeholder}
                readOnly={stage === "saving"}
                onFocus={(event) => event.currentTarget.select()}
                onChange={(event) => {
                  setDraft(event.target.value)
                  setError(undefined)
                }}
                onBlur={() => void save()}
                onKeyDown={(event) => {
                  if (event.nativeEvent.isComposing) return
                  if (event.key === "Enter") {
                    event.preventDefault()
                    back.current = true
                    void save()
                  } else if (event.key === "Escape" && stage !== "saving") {
                    event.stopPropagation()
                    back.current = true
                    leave()
                  }
                }}
                className={cn(box, "w-full bg-foreground/6 ring-1 ring-foreground/25 outline-none placeholder:text-muted-foreground aria-invalid:ring-destructive")}
              />
            </>
          )}
        </span>
        <span aria-hidden className="grid size-4 shrink-0 place-items-center">
          {stage === "saving" && <span className="size-3.5 animate-spin rounded-full border-2 border-current border-r-transparent opacity-60" />}
          {stage === "saved" && <CheckIcon className="size-4 animate-in duration-200 zoom-in-50 fade-in-0 motion-reduce:animate-none" />}
        </span>
      </span>
      {error && <span id={errorId} role="alert" className="px-1.5 pt-1 text-[13px] leading-snug font-normal tracking-normal text-destructive">{error}</span>}
      <span className="sr-only" aria-live="polite">{stage === "saving" ? "Saving" : stage === "saved" ? "Saved" : ""}</span>
    </span>
  )
}

export { InlineEdit }
