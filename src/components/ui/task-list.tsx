"use client"

import * as React from "react"
import { ChevronDown } from "lucide-react"

import { cn } from "@/lib/utils"
import { TextMorph } from "@/components/ui/text-morph"

export type TaskStatus = "waiting" | "working" | "done" | "failed" | "skipped"
export type Task = {
  id: string
  label: string
  status: TaskStatus
  /** A few words on how it went or what it is at: "38 read", "No access". */
  note?: string
}

const SAID: Record<TaskStatus, string> = { waiting: "Not started", working: "Working on it", done: "Done", failed: "Failed", skipped: "Skipped" }
const MARK: Partial<Record<TaskStatus, string>> = { done: "M5.1 8.3 7.2 10.4 11 6", failed: "M5.9 5.9 10.1 10.1M10.1 5.9 5.9 10.1", skipped: "M5.4 8H10.6" }

const css = `
[data-slot=task-list]{--task-ease:cubic-bezier(.22,1,.36,1)}
[data-slot=task-list] [data-turn]{transform-origin:8px 8px;animation:task-turn .9s linear infinite}
[data-slot=task-list] [data-mark]{stroke-dasharray:1 1;stroke-dashoffset:0}
[data-slot=task-list] [data-disc]{transform-origin:8px 8px}
[data-slot=task-list] [data-changed] [data-mark]{animation:task-draw .3s .16s ease-out both}
[data-slot=task-list] [data-changed] [data-disc]{animation:task-pop .34s var(--task-ease) both}
[data-slot=task-list] [data-line]{background:linear-gradient(currentColor,currentColor) 0 56%/0 1px no-repeat;transition:background-size .4s .12s var(--task-ease),color .3s}
[data-slot=task-list] [data-status=done] [data-line]{background-size:100% 1px}
[data-slot=task-list] [data-added]{animation:task-add .38s var(--task-ease) both}
@keyframes task-turn{to{transform:rotate(360deg)}}
@keyframes task-draw{from{stroke-dashoffset:1;opacity:0}1%{opacity:1}to{stroke-dashoffset:0}}
@keyframes task-pop{from{transform:scale(0)}}
@keyframes task-add{from{grid-template-rows:0fr;opacity:0}}
@media (prefers-reduced-motion:reduce){
[data-slot=task-list] :is([data-mark],[data-disc],[data-added],[data-line]){animation:none!important;transition:none}
[data-slot=task-list] [data-turn]{animation-duration:3s}}
`

function Sign({ status }: { status: TaskStatus }) {
  const ended = MARK[status]
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      data-tone={status === "done" ? "fern" : status === "failed" ? "clay" : undefined}
      className={cn("size-[1.15em] shrink-0", status === "done" || status === "failed" ? "text-(--tone-solid)" : "text-muted-foreground")}
    >
      <circle cx="8" cy="8" r="6.2" stroke="currentColor" className="opacity-35" strokeDasharray={status === "skipped" ? "2 2.4" : undefined} />
      {status === "working" && <circle data-turn cx="8" cy="8" r="6.2" pathLength={1} strokeDasharray=".28 1" stroke="currentColor" className="text-foreground" />}
      {(status === "done" || status === "failed") && <circle data-disc cx="8" cy="8" r="7" fill="currentColor" />}
      {ended && <path data-mark pathLength={1} d={ended} className={status === "skipped" ? "stroke-current" : "stroke-(--tone-on)"} />}
    </svg>
  )
}

/** One row. It remembers how it was first drawn, so only what changes while you watch is animated. */
function Row({ task, added }: { task: Task; added: boolean }) {
  const [first] = React.useState(task.status)
  const [changed, setChanged] = React.useState(false)
  if (!changed && task.status !== first) setChanged(true)
  const quiet = task.status === "done" || task.status === "skipped" || task.status === "waiting"
  return (
    <li data-status={task.status} data-changed={changed || undefined} data-added={added || undefined} aria-current={task.status === "working" ? "step" : undefined} className="grid grid-rows-[1fr]">
      <div className="min-h-0 overflow-hidden">
        <div className="flex items-start gap-2.5 py-1.5">
          <span className="grid h-[1.5em] place-items-center"><Sign key={task.status} status={task.status} /></span>
          <span className={cn("min-w-0 flex-1 leading-normal transition-colors duration-300", quiet ? "text-muted-foreground" : "font-medium text-foreground")}>
            <span data-line>{task.label}</span>
            <span className="sr-only">. {SAID[task.status]}</span>
          </span>
          {task.note && (
            <span data-tone={task.status === "failed" ? "clay" : undefined} className={cn("shrink-0 text-[.92em] leading-[1.63] tabular-nums", task.status === "failed" ? "text-(--tone-ink)" : "text-muted-foreground")}>
              <TextMorph>{task.note}</TextMorph>
            </span>
          )}
        </div>
      </div>
    </li>
  )
}

/**
 * What an agent means to do, ticked off as it goes. Closed, it is one line: how far it has got and what it
 * is on now. Tasks may be added, dropped or reworded while it works; keep their `id` and the rest stays put.
 */
function TaskList({
  tasks,
  title = "Plan",
  doneText = "All done",
  open: controlled,
  defaultOpen = true,
  onOpenChange,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "title"> & {
  tasks: Task[]
  title?: string
  /** What the closed line says once nothing is left to do. */
  doneText?: string
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}) {
  const [own, setOwn] = React.useState(defaultOpen)
  const open = controlled ?? own
  const id = React.useId()
  // The tasks that were there from the start just stand there; the ones that come later make their own room.
  const [begun] = React.useState(() => new Set(tasks.map((task) => task.id)))

  const over = tasks.filter((task) => task.status !== "waiting" && task.status !== "working").length
  const failed = tasks.filter((task) => task.status === "failed").length
  const now = tasks.find((task) => task.status === "working")
  const all = tasks.length > 0 && over === tasks.length
  const line = now?.label ?? (all ? (failed ? `${failed} didn’t work` : doneText) : over ? "Paused" : "Not started")

  return (
    <div data-slot="task-list" role="group" aria-labelledby={`${id}t`} className={cn("w-full rounded-xl border bg-card text-[13px] text-card-foreground", className)} {...props}>
      <div>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`${id}l`}
          onClick={() => {
            setOwn(!open)
            onOpenChange?.(!open)
          }}
          className="flex h-11 w-full items-center gap-2.5 rounded-[inherit] px-3.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <svg viewBox="0 0 16 16" fill="none" strokeWidth="2.4" aria-hidden data-tone={failed ? "sun" : "fern"} className="size-4 shrink-0 -rotate-90">
            <circle cx="8" cy="8" r="6.2" className="stroke-border" />
            <circle cx="8" cy="8" r="6.2" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - (tasks.length ? over / tasks.length : 0)} opacity={over ? 1 : 0} className="stroke-(--tone-solid) transition-[stroke-dashoffset,opacity] duration-300 ease-out motion-reduce:transition-none" />
          </svg>
          <span id={`${id}t`} className={cn("min-w-0 truncate font-medium", !open && "sr-only")}>{title}</span>
          {!open && <span className="min-w-0 flex-1 truncate font-medium duration-200 animate-in fade-in-0"><TextMorph>{line}</TextMorph></span>}
          <span className="ml-auto shrink-0 text-muted-foreground tabular-nums"><TextMorph>{`${over} of ${tasks.length}`}</TextMorph></span>
          <ChevronDown aria-hidden className={cn("size-4 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none", open && "rotate-180")} />
        </button>
      </div>
      <div id={`${id}l`} inert={!open} className={cn("grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none", open ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0")}>
        <div className="min-h-0 overflow-hidden">
          <ol className="border-t px-3.5 py-2">
            {tasks.map((task) => <Row key={task.id} task={task} added={!begun.has(task.id)} />)}
          </ol>
        </div>
      </div>
      <p role="status" className="sr-only">{all || now ? `${line}. ${over} of ${tasks.length}` : ""}</p>
      <style href="task-list" precedence="default">{css}</style>
    </div>
  )
}

export { TaskList }
