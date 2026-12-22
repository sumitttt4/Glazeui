"use client"

import * as React from "react"
import { ChevronRightIcon, FileIcon, FolderIcon, FolderOpenIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type TreeItem = {
  id: string
  name: string
  /** Replaces the file or folder icon. */
  icon?: React.ReactNode
  /** Shown at the end of the row: a count, a status, a size. */
  hint?: React.ReactNode
  children?: TreeItem[]
}

type Row = { item: TreeItem; level: number; parent?: string; inside: string[]; index: number; count: number }

/** The rows that can be seen, top to bottom, which is the order the arrow keys walk. */
function visible(items: TreeItem[], open: Set<string>, level = 1, inside: string[] = []): Row[] {
  return items.flatMap((item, index) => [
    { item, level, parent: inside.at(-1), inside, index, count: items.length },
    ...(item.children && open.has(item.id) ? visible(item.children, open, level + 1, [...inside, item.id]) : []),
  ])
}

/**
 * Files in folders, or anything else that nests. Up and Down walk the rows, Right opens a folder and
 * steps in, Left closes it and steps out, and typing the start of a name jumps to it. The line of the
 * folder under the pointer is lit, so a deep row shows where it belongs.
 */
function TreeView({
  items,
  value,
  defaultValue,
  onValueChange,
  defaultOpen = [],
  label = "Files",
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> & {
  items: TreeItem[]
  /** The id of the selected row. */
  value?: string
  defaultValue?: string
  onValueChange?: (id: string, item: TreeItem) => void
  /** Ids of the folders that start open. */
  defaultOpen?: string[]
  label?: string
}) {
  const [own, setOwn] = React.useState(defaultValue)
  const selected = value ?? own
  const [open, setOpen] = React.useState(() => new Set(defaultOpen))
  const rows = visible(items, open)
  const [focused, setFocused] = React.useState<string>()
  // One row can be reached with Tab: where you were, else the selected one, else the first.
  const stop = [focused, selected].find((id) => id !== undefined && rows.some((row) => row.item.id === id)) ?? rows[0]?.item.id
  // The folder that the row under the pointer sits in, or the row itself when it is an open folder.
  const [near, setNear] = React.useState<string>()
  const root = React.useRef<HTMLDivElement>(null)
  const typed = React.useRef({ text: "", at: 0 })

  const focus = (id?: string) => {
    if (id === undefined) return
    setFocused(id)
    root.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`)?.focus()
  }
  const toggle = (id: string, to = !open.has(id)) =>
    setOpen((all) => {
      const next = new Set(all)
      if (to) next.add(id)
      else next.delete(id)
      return next
    })
  const choose = (item: TreeItem) => {
    if (value === undefined) setOwn(item.id)
    onValueChange?.(item.id, item)
  }

  function onKeyDown(event: React.KeyboardEvent) {
    const at = rows.findIndex((row) => row.item.id === stop)
    const row = rows[at]
    if (!row || event.metaKey || event.ctrlKey || event.altKey) return
    const { item } = row
    const isOpen = open.has(item.id)
    if (event.key === "ArrowDown") focus(rows[at + 1]?.item.id)
    else if (event.key === "ArrowUp") focus(rows[at - 1]?.item.id)
    else if (event.key === "Home") focus(rows[0].item.id)
    else if (event.key === "End") focus(rows[rows.length - 1].item.id)
    else if (event.key === "ArrowRight") {
      if (item.children && !isOpen) toggle(item.id, true)
      else if (item.children?.length) focus(rows[at + 1].item.id)
    } else if (event.key === "ArrowLeft") {
      if (item.children && isOpen) toggle(item.id, false)
      else focus(row.parent)
    } else if (event.key === "Enter" || event.key === " ") {
      if (item.children) toggle(item.id)
      choose(item)
    } else if (event.key.length === 1) {
      const now = Date.now()
      const text = (now - typed.current.at < 600 ? typed.current.text : "") + event.key.toLowerCase()
      typed.current = { text, at: now }
      const from = text.length > 1 ? at : at + 1
      focus([...rows.slice(from), ...rows.slice(0, from)].find((other) => other.item.name.toLowerCase().startsWith(text))?.item.id)
    } else return
    event.preventDefault()
  }

  return (
    <div ref={root} role="tree" aria-label={label} data-slot="tree-view" onKeyDown={onKeyDown} onPointerLeave={() => setNear(undefined)} className={cn("w-full text-sm select-none", className)} {...props}>
      {rows.map(({ item, level, parent, inside, index, count }) => {
        const isOpen = open.has(item.id)
        const isSelected = selected === item.id
        return (
          <div
            key={item.id}
            role="treeitem"
            data-id={item.id}
            aria-level={level}
            aria-posinset={index + 1}
            aria-setsize={count}
            aria-selected={isSelected}
            aria-expanded={item.children ? isOpen : undefined}
            tabIndex={item.id === stop ? 0 : -1}
            onFocus={() => setFocused(item.id)}
            onPointerEnter={() => setNear(item.children && isOpen ? item.id : parent)}
            onClick={() => {
              if (item.children) toggle(item.id)
              choose(item)
            }}
            className={cn(
              "relative flex h-8 animate-in cursor-pointer items-center gap-1.5 rounded-md pr-2.5 outline-none duration-150 fade-in-0 slide-in-from-top-1 hover:bg-foreground/5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset motion-reduce:animate-none",
              isSelected && "bg-foreground/8 font-medium hover:bg-foreground/10"
            )}
            style={{ paddingLeft: 6 + (level - 1) * 18 }}
          >
            {/* A line down from each folder this row is inside. */}
            {inside.map((folder, i) => (
              <span key={folder} aria-hidden className={cn("absolute inset-y-0 w-px bg-border transition-colors duration-150", folder === near && "bg-foreground/45")} style={{ left: 14 + i * 18 }} />
            ))}
            <ChevronRightIcon aria-hidden className={cn("size-4 shrink-0 text-muted-foreground transition-transform duration-150", isOpen && "rotate-90", !item.children && "invisible")} />
            <span aria-hidden className="shrink-0 text-muted-foreground [&_svg]:size-4">{item.icon ?? (item.children ? isOpen ? <FolderOpenIcon /> : <FolderIcon /> : <FileIcon />)}</span>
            <span className="min-w-0 flex-1 truncate">{item.name}</span>
            {item.hint !== undefined && <span className="shrink-0 text-xs font-normal text-muted-foreground tabular-nums">{item.hint}</span>}
          </div>
        )
      })}
    </div>
  )
}

export { TreeView }
export type { TreeItem }
