"use client"

import * as React from "react"
import { Check, ChevronLeft, ChevronRight, Copy, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { TextMorph } from "@/components/ui/text-morph"

export type ArtifactVersion = {
  id: string
  content: string
  /** What was asked for or changed: "Shorter, and it says when we open". */
  note?: string
}

type Piece = { text: string; is: "same" | "added" | "removed" }

/** What changed from one text to the next, by word, or by line for code and for texts too long to go by word. */
function changesBetween(before: string, after: string, byLine: boolean): Piece[] {
  let split = (text: string) => (byLine ? text.split(/(?<=\n)/) : (text.match(/\s+|[^\s]+/g) ?? []))
  let a = split(before)
  let b = split(after)
  if (a.length * b.length > 4_000_000) {
    split = (text) => text.split(/(?<=\n)/)
    a = split(before)
    b = split(after)
  }
  // Two thousand lines against two thousand: past that, all of it is shown as new.
  if (a.length * b.length > 4_000_000) return [{ text: before, is: "removed" }, { text: after, is: "added" }]
  const w = b.length + 1
  const longest = new Uint32Array((a.length + 1) * w)
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      longest[i * w + j] = a[i] === b[j] ? longest[(i + 1) * w + j + 1] + 1 : Math.max(longest[(i + 1) * w + j], longest[i * w + j + 1])

  const raw: Piece[] = []
  const add = (is: Piece["is"], text: string) => {
    const last = raw.at(-1)
    if (last?.is === is) last.text += text
    else raw.push({ is, text })
  }
  for (let i = 0, j = 0; i < a.length || j < b.length; ) {
    if (i < a.length && j < b.length && a[i] === b[j]) add("same", a[i++]), j++
    else if (j >= b.length || (i < a.length && longest[(i + 1) * w + j] >= longest[i * w + j + 1])) add("removed", a[i++])
    else add("added", b[j++])
  }

  // Then as a person would mark it: all that went, all that came. A lone space between two changed words
  // belongs to the change, so that "two new words" is one mark and not three.
  const out: Piece[] = []
  let gone = ""
  let come = ""
  raw.forEach(({ is, text }, k) => {
    const joins = !byLine && text === " " && (gone || come) && raw[k + 1]
    if (is !== "same") return void (is === "removed" ? (gone += text) : (come += text))
    if (joins) return void ((gone &&= gone + text), (come &&= come + text))
    if (gone) out.push({ text: gone, is: "removed" })
    if (come) out.push({ text: come, is: "added" })
    gone = come = ""
    out.push({ text, is })
  })
  if (gone) out.push({ text: gone, is: "removed" })
  if (come) out.push({ text: come, is: "added" })
  return out
}

const LOOK = { same: "", added: "rounded-[3px] bg-(--tone-soft) text-(--tone-ink) no-underline", removed: "rounded-[3px] bg-(--tone-soft) text-(--tone-ink) line-through decoration-1" }

function Changes({ before, after, code }: { before: string; after: string; code: boolean }) {
  const pieces = React.useMemo(() => changesBetween(before, after, code), [before, after, code])
  return pieces.map((piece, i) => {
    if (piece.is === "same") return <React.Fragment key={i}>{piece.text}</React.Fragment>
    const Tag = piece.is === "added" ? "ins" : "del"
    return (
      <Tag key={i} data-tone={piece.is === "added" ? "fern" : "clay"} className={cn(LOOK[piece.is], code ? "-mr-4 -ml-6 block rounded-none pr-4 pl-6 no-underline" : "box-decoration-clone px-[.15em]")}>
        <span className="sr-only">{piece.is === "added" ? " added: " : " removed: "}</span>
        {code
          ? piece.text.replace(/\n$/, "").split("\n").map((line, k) => (
              <span key={k} className="relative block">
                <span aria-hidden className="absolute -left-3 select-none">{piece.is === "added" ? "+" : "−"}</span>
                {line || " "}
              </span>
            ))
          : piece.text}
      </Tag>
    )
  })
}

/** Says "Copied" only once it is on the clipboard, and says so when it couldn't be. */
function CopyButton({ text }: { text: string }) {
  const [state, setState] = React.useState<"idle" | "copied" | "failed">("idle")
  React.useEffect(() => {
    if (state === "idle") return
    const timer = setTimeout(() => setState("idle"), 2000)
    return () => clearTimeout(timer)
  }, [state])
  const label = state === "copied" ? "Copied" : state === "failed" ? "Couldn’t copy" : "Copy"
  return (
    <Button variant="ghost" size="icon-sm" aria-label={label} title={label} onClick={() => navigator.clipboard.writeText(text).then(() => setState("copied"), () => setState("failed"))}>
      {state === "copied" ? <Check /> : state === "failed" ? <X /> : <Copy />}
      <span role="status" className="sr-only">{state === "idle" ? "" : label}</span>
    </Button>
  )
}

/**
 * The thing being made, beside the talk about it: a letter, a page, a file. Every version is kept. Step back
 * through them, see what each one changed, and bring an older one back.
 */
function ArtifactPanel({
  title,
  versions,
  version,
  onVersionChange,
  onRestore,
  onClose,
  kind = "text",
  writing = false,
  render,
  className,
  ...props
}: Omit<React.ComponentProps<"section">, "title"> & {
  title: string
  /** Oldest first. */
  versions: ArtifactVersion[]
  /** The id of the one shown. Leave it out and the panel keeps to the newest until someone steps back. */
  version?: string
  /** Called with an id, or with null for "the newest, whichever that is". */
  onVersionChange?: (id: string | null) => void
  /** Called with an older version to make it the newest again. Without it, there is no Restore. */
  onRestore?: (version: ArtifactVersion) => void
  onClose?: () => void
  kind?: "text" | "code"
  /** The newest version is still being written. */
  writing?: boolean
  /** Draws the content, for Markdown or a preview. What changed is always shown as text. */
  render?: (content: string) => React.ReactNode
}) {
  const [own, setOwn] = React.useState<string | null>(null)
  const [comparing, setComparing] = React.useState(false)
  const wanted = version ?? own
  const found = versions.findIndex((v) => v.id === wanted)
  const at = found < 0 ? versions.length - 1 : found
  const shown = versions[at]
  const before = versions[at - 1]
  const newest = at === versions.length - 1
  const live = writing && newest
  const compare = comparing && !!before && !live
  const go = (index: number) => {
    const id = index >= versions.length - 1 ? null : versions[index].id
    setOwn(id)
    onVersionChange?.(id)
  }

  // It follows the writing, unless the reader has scrolled up to read; back at the end, it follows again.
  const body = React.useRef<HTMLDivElement>(null)
  const following = React.useRef(true)
  React.useEffect(() => {
    if (live && following.current && body.current) body.current.scrollTop = body.current.scrollHeight
  }, [live, shown?.content])

  return (
    <section data-slot="artifact-panel" aria-label={title} aria-busy={live || undefined} className={cn("flex min-h-0 w-full flex-col overflow-hidden rounded-xl border bg-card text-card-foreground", className)} {...props}>
      <header className="flex h-12 shrink-0 items-center gap-1 border-b pr-2 pl-4">
        <h2 className="mr-auto min-w-0 truncate text-sm font-medium">{title}</h2>
        {versions.length > 1 && (
          <div role="group" aria-label="Versions" className="flex shrink-0 items-center text-xs text-muted-foreground tabular-nums">
            <Button variant="ghost" size="icon-sm" aria-label="Older version" disabled={at <= 0} onClick={() => go(at - 1)}><ChevronLeft /></Button>
            <span role="status"><span className="sr-only">Version </span><TextMorph>{`${at + 1} of ${versions.length}`}</TextMorph></span>
            <Button variant="ghost" size="icon-sm" aria-label="Newer version" disabled={newest} onClick={() => go(at + 1)}><ChevronRight /></Button>
          </div>
        )}
        {shown && <CopyButton text={shown.content} />}
        {onClose && <Button variant="ghost" size="icon-sm" aria-label={`Close ${title}`} onClick={onClose}><X /></Button>}
      </header>

      {(before || shown?.note || live) && (
        <div className="flex min-h-10 shrink-0 items-center gap-3 border-b py-1 pr-2 pl-4 text-[13px] text-muted-foreground">
          <p className="mr-auto min-w-0 truncate">{live ? "Writing…" : (shown?.note ?? `Version ${at + 1}`)}</p>
          {before && !live && (
            <Button variant={comparing ? "secondary" : "ghost"} size="sm" aria-pressed={comparing} onClick={() => setComparing(!comparing)}>
              Changes
            </Button>
          )}
        </div>
      )}

      <div
        ref={body}
        tabIndex={0}
        role="region"
        aria-label={`${title}, version ${at + 1}`}
        onScroll={(event) => {
          const { scrollHeight, scrollTop, clientHeight } = event.currentTarget
          following.current = scrollHeight - scrollTop - clientHeight < 24
        }}
        className={cn(
          "scrollbar-thin min-h-0 flex-1 overflow-auto p-4 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
          kind === "code" ? "font-mono text-[12.5px] leading-relaxed whitespace-pre" : "text-sm leading-relaxed wrap-anywhere",
          (compare || !render) && kind === "text" && "whitespace-pre-wrap"
        )}
      >
        {shown && (
          <div key={`${shown.id}${compare}`} className={cn("max-w-prose duration-200 animate-in fade-in-0 motion-reduce:animate-none", kind === "code" && "w-max max-w-none min-w-full pl-2")}>
            {compare ? <Changes before={before.content} after={shown.content} code={kind === "code"} /> : render ? render(shown.content) : shown.content}
            {live && <span aria-hidden className="ml-0.5 inline-block h-[1.05em] w-[2px] animate-pulse bg-foreground align-[-.15em] motion-reduce:animate-none" />}
          </div>
        )}
      </div>

      {!newest && (
        <footer className="flex min-h-12 shrink-0 flex-wrap items-center gap-2 border-t px-4 py-2 text-[13px] duration-200 animate-in fade-in-0 slide-in-from-bottom-2 motion-reduce:animate-none">
          <p className="mr-auto text-muted-foreground">This is an older version.</p>
          <Button variant="ghost" size="sm" onClick={() => go(versions.length - 1)}>Back to newest</Button>
          {onRestore && (
            <Button size="sm" variant="outline" disabled={writing} onClick={() => { onRestore(shown); go(versions.length) }}>
              Restore
            </Button>
          )}
        </footer>
      )}
    </section>
  )
}

export { ArtifactPanel }
