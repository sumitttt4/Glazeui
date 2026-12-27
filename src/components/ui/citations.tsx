"use client"

import * as React from "react"
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

export type Source = {
  title: string
  url: string
  /** The sentence the claim rests on, word for word. */
  quote?: string
  /** Where it is from, if that isn't the address's own name: "Lisbon Tourism". */
  site?: string
  /** A small picture for the site. Without one, its first letter. */
  icon?: React.ReactNode
}

type Shared = { sources: Source[]; lit: number | null; setLit: (n: number | null) => void }
const Context = React.createContext<Shared | null>(null)
function useCitations(part: string) {
  const shared = React.useContext(Context)
  if (!shared) throw new Error(`${part} goes inside <Citations>.`)
  return shared
}

/** An address that is safe to link to, or nothing: a model can write "javascript:" as easily as "https:". */
function safe(url: string) {
  try {
    const parsed = new URL(url)
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed : undefined
  } catch {
    return undefined
  }
}
const siteOf = (source: Source) => source.site ?? safe(source.url)?.hostname.replace(/^www\./, "") ?? source.title

/** An answer and what it rests on. The marks in it and the list under it know of each other. */
function Citations({ sources, className, ...props }: React.ComponentProps<"div"> & { sources: Source[] }) {
  const [lit, setLit] = React.useState<number | null>(null)
  const shared = React.useMemo(() => ({ sources, lit, setLit }), [sources, lit])
  return (
    <Context value={shared}>
      <div data-slot="citations" className={cn("grid grid-cols-[minmax(0,1fr)] gap-4", className)} {...props} />
    </Context>
  )
}

function SiteMark({ source, className }: { source: Source; className?: string }) {
  return (
    <span aria-hidden className={cn("grid size-4 shrink-0 place-items-center overflow-hidden rounded-[5px] bg-secondary text-[9px] font-semibold text-foreground uppercase [&_img]:size-full [&_svg]:size-full", className)}>
      {source.icon ?? siteOf(source).slice(0, 1)}
    </span>
  )
}

/**
 * The mark after a claim: the numbers of the sources it rests on, counted from 1. Point at it, press it or
 * reach it with the keyboard, and the source opens with the sentence it was taken from.
 */
function Cite({ of, className }: { of: number | number[]; className?: string }) {
  const { sources, lit, setLit } = useCitations("Cite")
  const numbers = (Array.isArray(of) ? of : [of]).filter((n) => sources[n - 1])
  const [open, setOpen] = React.useState(false)
  const [at, setAt] = React.useState(0)
  if (!numbers.length) return null
  const n = numbers[Math.min(at, numbers.length - 1)]
  const source = sources[n - 1]
  const link = safe(source.url)
  const step = (by: number) => {
    const next = (at + by + numbers.length) % numbers.length
    setAt(next)
    setLit(numbers[next])
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        setLit(next ? n : null)
      }}
    >
      <PopoverTrigger
        openOnHover
        delay={120}
        closeDelay={120}
        data-lit={(lit !== null && numbers.includes(lit)) || undefined}
        aria-label={`${numbers.length > 1 ? "Sources" : "Source"} ${numbers.join(", ")}: ${numbers.map((i) => sources[i - 1].title).join("; ")}`}
        className={cn(
          // Larger to press than to look at, so that a finger finds it and the line stays as high as it was.
          "relative ms-[.2em] me-[.05em] inline-flex h-[1.45em] min-w-[1.45em] cursor-pointer items-center justify-center rounded-[.45em] bg-secondary px-[.4em] align-[.12em] text-[.72em] leading-none font-medium text-muted-foreground tabular-nums outline-none transition-colors duration-150 after:absolute after:-inset-x-1 after:-inset-y-2",
          "hover:bg-foreground hover:text-background focus-visible:ring-2 focus-visible:ring-ring data-lit:bg-foreground data-lit:text-background data-popup-open:bg-foreground data-popup-open:text-background",
          className
        )}
      >
        {numbers.join(", ")}
      </PopoverTrigger>
      <PopoverContent align="start" side="top" sideOffset={8} initialFocus={false} className="w-80 max-w-[calc(100vw-2rem)] gap-0 p-0">
        <div key={n} className="grid gap-1.5 p-3.5 duration-200 animate-in fade-in-0 motion-reduce:animate-none">
          <span className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
            <SiteMark source={source} />
            <span className="truncate">{siteOf(source)}</span>
          </span>
          <span className="text-sm leading-snug font-medium text-balance">{source.title}</span>
          {source.quote && <q className="mt-1 border-l-2 pl-3 text-[13px] leading-relaxed text-muted-foreground">{source.quote}</q>}
        </div>
        {(link || numbers.length > 1) && (
          <div className="flex h-10 items-center border-t pr-1.5 pl-3.5">
            {link && (
              <a href={link.href} target="_blank" rel="noreferrer" className="group/open inline-flex items-center gap-1 rounded-sm text-[13px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring">
                Open source
                <ArrowUpRight className="size-3.5 text-muted-foreground transition-transform duration-200 group-hover/open:translate-x-0.5 group-hover/open:-translate-y-0.5 motion-reduce:transition-none" />
              </a>
            )}
            {numbers.length > 1 && (
              <span className="ml-auto flex items-center text-xs text-muted-foreground tabular-nums">
                <Button variant="ghost" size="icon-sm" aria-label="Previous source" onClick={() => step(-1)}><ChevronLeft /></Button>
                <span aria-live="polite">{at + 1} of {numbers.length}</span>
                <Button variant="ghost" size="icon-sm" aria-label="Next source" onClick={() => step(1)}><ChevronRight /></Button>
              </span>
            )}
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}

/**
 * Text as a model writes it, with [1] or [2, 3] where a source goes, and a mark in place of each. While the
 * text is still arriving, a mark that is only half there ("[1") is held back instead of flashing by.
 */
function CitedText({ children, streaming }: { children: string; streaming?: boolean }) {
  const { sources } = useCitations("CitedText")
  const text = streaming ? children.replace(/\s*\[[\d,\s]*$/, "") : children
  return text.split(/(\s*\[\d+(?:\s*,\s*\d+)*\])/).map((part, i) => {
    if (i % 2 === 0) return part
    const numbers = (part.match(/\d+/g) ?? []).map(Number).filter((n) => sources[n - 1])
    // A number no source has is the writer's own bracket, or a mistake: it is left as it was written.
    return numbers.length ? <Cite key={i} of={numbers} /> : part
  })
}

/** What the answer rests on, in order. Point at one and its marks light up in the text. */
function SourceList({ label = "Sources", className, ...props }: React.ComponentProps<"div"> & { label?: string }) {
  const { sources, lit, setLit } = useCitations("SourceList")
  const id = React.useId()
  if (!sources.length) return null
  return (
    <div data-slot="source-list" role="group" aria-labelledby={id} className={cn("grid grid-cols-[minmax(0,1fr)] gap-1.5", className)} {...props}>
      <p id={id} className="text-xs font-medium text-muted-foreground">{label}</p>
      <ol className="-mx-2 grid grid-cols-[minmax(0,1fr)]">
        {sources.map((source, i) => {
          const link = safe(source.url)
          const Row = link ? "a" : "div"
          return (
            <li key={i}>
              <Row
                {...(link && { href: link.href, target: "_blank", rel: "noreferrer" })}
                data-lit={lit === i + 1 || undefined}
                onPointerEnter={(event) => event.pointerType === "mouse" && setLit(i + 1)}
                onPointerLeave={() => setLit(null)}
                onFocus={() => setLit(i + 1)}
                onBlur={() => setLit(null)}
                className="group/source flex min-h-9 items-center gap-2.5 rounded-md px-2 py-1.5 text-[13px] outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-ring data-lit:bg-accent"
              >
                <span className="w-3 shrink-0 text-right text-xs text-muted-foreground tabular-nums">{i + 1}</span>
                <SiteMark source={source} />
                <span className="min-w-0 truncate font-medium">{source.title}</span>
                <span className="ml-auto max-w-[40%] shrink-0 truncate text-xs text-muted-foreground">{siteOf(source)}</span>
              </Row>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

export { Citations, Cite, CitedText, SourceList }
