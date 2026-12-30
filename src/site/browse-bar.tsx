import * as React from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { Cancel01Icon, Search01Icon } from "@hugeicons/core-free-icons"

import { cn } from "@/lib/utils"

/**
 * Search and categories for a long list, which stay at the top while the list scrolls. On a phone the
 * search goes under the header and only the categories stay.
 */
export function BrowseBar({ search, onSearch, placeholder, label, options, value, onPick }: {
  search: string
  onSearch: (search: string) => void
  placeholder: string
  label: string
  options: { value: string; label: string }[]
  value: string
  onPick: (value: string) => void
}) {
  const start = React.useRef<HTMLDivElement>(null)
  const row = React.useRef<HTMLDivElement>(null)
  // Picking from halfway down starts the new list at its beginning.
  const toStart = () => {
    const el = start.current
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start" })
  }
  // The chosen one is in sight, also when the address chose it.
  React.useEffect(() => {
    const box = row.current
    const on = box?.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (box && on) box.scrollLeft = on.offsetLeft - box.clientWidth / 2 + on.clientWidth / 2
  }, [value])
  return (
    <>
      <div ref={start} aria-hidden className="scroll-mt-(--header-height)" />
      <div data-slot="browse-bar" className="bg-background sticky top-[calc(var(--header-height)-3.5rem)] z-30 -mx-4 flex flex-col gap-2 px-4 py-2 sm:top-(--header-height) sm:mx-0 sm:flex-row sm:items-center sm:px-0 sm:py-3">
        <label className="border-input bg-card focus-within:border-ring focus-within:ring-ring/20 flex h-11 shrink-0 items-center gap-2.5 rounded-xl border px-3.5 focus-within:ring-3 sm:order-last sm:h-9 sm:w-56 sm:rounded-[10px] sm:px-3">
          <HugeiconsIcon icon={Search01Icon} size={16} className="text-muted-foreground shrink-0" />
          <input value={search} onChange={(e) => { toStart(); onSearch(e.target.value) }} placeholder={placeholder} aria-label={label} className="placeholder:text-muted-foreground min-w-0 flex-1 bg-transparent text-base outline-none sm:text-[13px]" />
          {search && (
            <button type="button" aria-label="Clear search" onClick={() => onSearch("")} className="text-muted-foreground hover:text-foreground -mr-1 grid size-6 shrink-0 cursor-pointer place-items-center rounded-md">
              <HugeiconsIcon icon={Cancel01Icon} size={14} />
            </button>
          )}
        </label>
        <div ref={row} role="group" aria-label="Show" className="relative -mx-4 flex min-w-0 flex-1 gap-1 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:mx-0 sm:px-1">
          {options.map((o) => (
            <button key={o.value} data-press type="button" aria-pressed={value === o.value} onClick={() => { toStart(); onPick(o.value) }} className={cn("focus-visible:ring-ring flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[13px] font-medium transition-colors outline-none focus-visible:ring-2", value === o.value ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground hover:bg-accent")}>
              {o.label}
            </button>
          ))}
        </div>
      </div>
    </>
  )
}
