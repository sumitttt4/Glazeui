import * as React from "react"
import { Link } from "react-router-dom"

import { cn } from "@/lib/utils"
import type { Block } from "@/blocks"
import { Recover } from "@/site/later"
import { NEW_BLOCKS } from "@/site/new"

/**
 * A block running for real, drawn `width` wide and scaled to its box. It is there only while the box is
 * near the screen, so a long page costs no more than a short one. It stays inert: a link to the
 * block's page lies over it, so it never steals a click.
 */
export function BlockPreview({ block, width: wide, phone, phoneOnly }: { block: Block; width: number; phone?: number; phoneOnly?: boolean }) {
  const frame = React.useRef<HTMLDivElement>(null)
  const [width, setWidth] = React.useState(0)
  const [near, setNear] = React.useState(false)
  React.useEffect(() => {
    const el = frame.current!
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width))
    const io = new IntersectionObserver((entries) => setNear(entries[entries.length - 1].isIntersecting), { rootMargin: "500px" })
    ro.observe(el)
    io.observe(el)
    return () => {
      ro.disconnect()
      io.disconnect()
    }
  }, [])
  // Narrow boxes can ask for the block's phone layout, which stays readable; `phoneOnly`, on a phone alone.
  const W = phone && width > 0 && width < 560 && (!phoneOnly || window.innerWidth < 640) ? phone : wide
  const scale = width / W
  const Shown = block.component
  return (
    <div ref={frame} className="relative size-full overflow-hidden">
      {near && scale > 0 ? (
        <div aria-hidden inert className="pointer-events-none absolute top-0 left-0 origin-top-left select-none" style={{ width: W, height: "100%", transform: `scale(${scale})` }}>
          <div style={{ height: `${100 / scale}%` }} className="overflow-hidden [&>div]:!min-h-full">
            <Recover quiet><React.Suspense fallback={null}><Shown /></React.Suspense></Recover>
          </div>
        </div>
      ) : (
        <div aria-hidden className="bg-muted/40 absolute inset-0" />
      )}
    </div>
  )
}

/** A small form would be lost on a wide stage. */
const stageOf = (block: Block) => (block.category === "Login" ? 900 : 1180)

/** A block in a list: what it looks like and its name. Leads to its page. */
export function BlockTile({ block, className }: { block: Block; className?: string }) {
  return (
    <li id={block.name} className={cn("group bg-card ring-border hover:ring-foreground/25 relative flex min-w-0 scroll-mt-32 flex-col overflow-hidden rounded-[18px] ring-1 transition-shadow", className)}>
      <div className="bg-background relative aspect-16/10 overflow-hidden"><BlockPreview block={block} width={stageOf(block)} phone={520} phoneOnly /></div>
      <div className="border-border border-t px-4 py-3">
        <p className="flex items-center gap-2">
          <Link to={`/blocks/${block.name}`} className="min-w-0 flex-1 truncate text-sm font-medium outline-none after:absolute after:inset-0 after:rounded-[18px] focus-visible:after:ring-2 focus-visible:after:ring-ring">{block.title}</Link>
          {NEW_BLOCKS.has(block.name) && <span className="bg-primary/10 text-primary dark:text-[color-mix(in_oklab,var(--primary)_72%,white)] shrink-0 rounded px-1.5 py-px text-[11px] font-medium">New</span>}
        </p>
        <p className="text-muted-foreground mt-0.5 line-clamp-1 text-[13px]">{block.description}</p>
      </div>
    </li>
  )
}
