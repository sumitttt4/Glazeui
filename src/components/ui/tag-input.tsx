"use client"

import * as React from "react"
import { XIcon } from "lucide-react"

import { cn } from "@/lib/utils"

const css = `
@keyframes tag-input-nudge{0%,100%{transform:none}25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}
[data-slot=tag-input] [data-nudge]{animation:tag-input-nudge .16s ease-in-out 2}
@media (prefers-reduced-motion:reduce){[data-slot=tag-input] [data-nudge]{animation:none}}
`

/**
 * A field that holds several short values: labels, emails, topics. Enter or a comma adds one, and a
 * pasted list is split up. Backspace picks the last tag first and removes it on the second press, so
 * a held key can't empty the field. A tag that is already there shakes instead of being added twice.
 */
function TagInput({
  value,
  defaultValue = [],
  onValueChange,
  max,
  validate,
  placeholder = "Add a tag",
  disabled,
  className,
  ...props
}: Omit<React.ComponentProps<"input">, "value" | "defaultValue" | "max" | "size"> & {
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (tags: string[]) => void
  max?: number
  /** Return why a tag can't be added, or nothing when it can. */
  validate?: (tag: string) => string | undefined
}) {
  const [own, setOwn] = React.useState(defaultValue)
  const tags = value ?? own
  const [text, setText] = React.useState("")
  const [picked, setPicked] = React.useState(-1)
  const [error, setError] = React.useState("")
  const [nudge, setNudge] = React.useState({ tag: "", times: 0 })
  // Tags put in by hand grow into place; the ones it started with are just there.
  const fresh = React.useRef(new Set<string>())
  const input = React.useRef<HTMLInputElement>(null)
  const errorId = React.useId()

  function change(next: string[]) {
    if (value === undefined) setOwn(next)
    onValueChange?.(next)
  }

  /** Adds what it can and gives back what it couldn't, which stays in the field. */
  function add(parts: string[]) {
    const next = [...tags]
    const left: string[] = []
    let problem = ""
    for (const part of parts.map((p) => p.trim()).filter(Boolean)) {
      const same = next.find((tag) => tag.toLowerCase() === part.toLowerCase())
      if (same) {
        setNudge((last) => ({ tag: same, times: last.times + 1 }))
        continue
      }
      const reason = max !== undefined && next.length >= max ? `No more than ${max}` : validate?.(part)
      if (reason) {
        problem ||= reason
        left.push(part)
      } else {
        fresh.current.add(part)
        next.push(part)
      }
    }
    setError(problem)
    setText(left.join(", "))
    if (next.length !== tags.length) change(next)
  }

  function remove(index: number) {
    fresh.current.delete(tags[index])
    change(tags.filter((_, i) => i !== index))
    setPicked(-1)
    setError("")
    input.current?.focus()
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return
    const atStart = event.currentTarget.selectionStart === 0 && event.currentTarget.selectionEnd === 0
    if (event.key === "Enter" || event.key === ",") {
      if (!text.trim()) return event.key === "," ? event.preventDefault() : undefined
      event.preventDefault()
      add(text.split(","))
    } else if ((event.key === "Backspace" || event.key === "Delete") && picked >= 0) {
      event.preventDefault()
      if (!event.repeat) remove(picked)
    } else if (event.key === "Backspace" && atStart && tags.length && !event.repeat) {
      event.preventDefault()
      setPicked(tags.length - 1)
    } else if (event.key === "ArrowLeft" && atStart && tags.length) {
      event.preventDefault()
      setPicked(picked < 0 ? tags.length - 1 : Math.max(0, picked - 1))
    } else if (event.key === "ArrowRight" && picked >= 0) {
      event.preventDefault()
      setPicked(picked + 1 < tags.length ? picked + 1 : -1)
    } else if (event.key === "Escape") setPicked(-1)
  }

  return (
    <div data-slot="tag-input" className={cn("w-full", className)}>
      <style>{css}</style>
      <div
        data-slot="input-group"
        data-disabled={disabled || undefined}
        onMouseDown={(event) => {
          if (event.target !== event.currentTarget) return
          event.preventDefault()
          input.current?.focus()
        }}
        className="flex min-h-9 w-full cursor-text flex-wrap items-center gap-1 rounded-md border border-input bg-transparent p-1 text-sm transition-colors not-focus-within:hover:border-foreground/35 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 dark:bg-input/30"
      >
        {tags.map((tag, i) => (
          <span
            // The count restarts the shake when the same tag is typed again.
            key={nudge.tag === tag ? `${tag}-${nudge.times}` : tag}
            data-nudge={nudge.tag === tag || undefined}
            className={cn(
              "inline-flex h-7 max-w-full items-center rounded-[min(var(--radius-md),8px)] bg-foreground/8 pl-2.5 transition-colors",
              fresh.current.has(tag) && nudge.tag !== tag && "animate-in duration-150 zoom-in-75 fade-in-0 motion-reduce:animate-none",
              picked === i && "bg-foreground text-background"
            )}
          >
            <span className="truncate">{tag}</span>
            <button
              type="button"
              tabIndex={-1}
              disabled={disabled}
              aria-label={`Remove ${tag}`}
              onClick={() => remove(i)}
              className="grid size-7 shrink-0 cursor-pointer place-items-center opacity-60 outline-none hover:opacity-100"
            >
              <XIcon className="size-3" />
            </button>
          </span>
        ))}
        <input
          {...props}
          ref={input}
          disabled={disabled}
          value={text}
          placeholder={tags.length ? undefined : placeholder}
          aria-label={props["aria-label"] ?? (props.id ? undefined : placeholder)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          onChange={(event) => {
            setText(event.target.value)
            setPicked(-1)
            setError("")
          }}
          onKeyDown={onKeyDown}
          onPaste={(event) => {
            const pasted = event.clipboardData.getData("text")
            if (!/[,;\n\t]/.test(pasted)) return
            event.preventDefault()
            add(pasted.split(/[,;\n\t]+/))
          }}
          onBlur={(event) => {
            setPicked(-1)
            if (text.trim()) add(text.split(","))
            props.onBlur?.(event)
          }}
          className="h-7 min-w-24 flex-1 bg-transparent px-1.5 text-base outline-none placeholder:text-muted-foreground md:text-sm"
        />
      </div>
      {error && <p id={errorId} className="mt-1.5 text-[13px] text-destructive">{error}</p>}
      <span className="sr-only" aria-live="polite">{picked >= 0 && tags[picked] ? `${tags[picked]} selected, press Backspace to remove it` : ""}</span>
    </div>
  )
}

export { TagInput }
