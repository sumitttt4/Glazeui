"use client"

import * as React from "react"
import { FileIcon, RotateCwIcon, UploadIcon, XIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type UploadItem = {
  id: string
  file: File
  /** An address for the picture, when the file is one. */
  preview?: string
  progress: number
  state: "uploading" | "done" | "failed" | "refused"
  error?: string
  /** On its way out: the row folds up before it goes. */
  leaving?: boolean
}

type UploadOptions = { signal: AbortSignal; onProgress: (fraction: number) => void }

/** 1536 → "1.5 KB" */
function fileSize(bytes: number) {
  if (bytes < 1000) return `${bytes} B`
  if (bytes < 1_000_000) return `${+(bytes / 1000).toFixed(1)} KB`
  if (bytes < 1_000_000_000) return `${+(bytes / 1_000_000).toFixed(1)} MB`
  return `${+(bytes / 1_000_000_000).toFixed(1)} GB`
}

/** Whether a file fits an `accept` list such as "image/*,.pdf". */
function accepts(file: File, accept?: string) {
  if (!accept) return true
  return accept.split(",").some((part) => {
    const rule = part.trim().toLowerCase()
    if (!rule) return false
    if (rule.startsWith(".")) return file.name.toLowerCase().endsWith(rule)
    if (rule.endsWith("/*")) return file.type.startsWith(rule.slice(0, -1))
    return file.type === rule
  })
}

/**
 * A place to drop files, and the list of what was dropped. Each row fills up as its file uploads and
 * can be stopped, tried again or removed. A file that can't be taken stays in the list with the
 * reason, so nothing disappears without a word.
 *
 * `onUpload` does the sending: report progress from 0 to 1, throw to fail, and stop on `signal`.
 */
function FileUpload({
  onUpload,
  onFilesChange,
  accept,
  maxSize,
  maxFiles,
  multiple = true,
  disabled = false,
  title = "Drop files here",
  hint,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "title" | "onDrop"> & {
  onUpload?: (file: File, options: UploadOptions) => Promise<unknown>
  /** The files that have finished uploading, each time that changes. */
  onFilesChange?: (files: File[]) => void
  /** As on an <input>: "image/*,.pdf". */
  accept?: string
  /** In bytes. */
  maxSize?: number
  maxFiles?: number
  multiple?: boolean
  disabled?: boolean
  title?: string
  hint?: string
}) {
  const [items, setItems] = React.useState<UploadItem[]>([])
  const [over, setOver] = React.useState(0)
  const input = React.useRef<HTMLInputElement>(null)
  const running = React.useRef(new Map<string, AbortController>())
  const previews = React.useRef(new Set<string>())
  // dragenter and dragleave also fire for children, so count them instead of trusting either.
  const depth = React.useRef(0)

  React.useEffect(() => {
    const jobs = running.current
    const urls = previews.current
    return () => {
      jobs.forEach((job) => job.abort())
      urls.forEach((url) => URL.revokeObjectURL(url))
    }
  }, [])

  const finished = items.filter((item) => item.state === "done" && !item.leaving)
  const report = React.useRef(onFilesChange)
  React.useEffect(() => {
    report.current = onFilesChange
  })
  const finishedKey = finished.map((item) => item.id).join()
  const started = React.useRef(false)
  React.useEffect(() => {
    if (started.current) report.current?.(finished.map((item) => item.file))
    started.current = true
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finishedKey])

  const patch = (id: string, change: Partial<UploadItem>) =>
    setItems((all) => all.map((item) => (item.id === id ? { ...item, ...change } : item)))

  async function send(id: string, file: File) {
    if (!onUpload) return patch(id, { state: "done", progress: 1 })
    const job = new AbortController()
    running.current.set(id, job)
    patch(id, { state: "uploading", progress: 0, error: undefined })
    try {
      await onUpload(file, {
        signal: job.signal,
        onProgress: (fraction) => !job.signal.aborted && patch(id, { progress: Math.min(1, Math.max(0, fraction)) }),
      })
      if (!job.signal.aborted) patch(id, { state: "done", progress: 1 })
    } catch (error) {
      if (!job.signal.aborted) patch(id, { state: "failed", error: error instanceof Error && error.message ? error.message : "The upload stopped" })
    } finally {
      if (running.current.get(id) === job) running.current.delete(id)
    }
  }

  function add(list: FileList | File[]) {
    if (disabled) return
    const files = multiple ? [...list] : [...list].slice(0, 1)
    let room = maxFiles === undefined ? Infinity : maxFiles - items.filter((item) => item.state !== "refused" && !item.leaving).length
    const added = files.map((file): UploadItem => {
      const error = !accepts(file, accept)
        ? "This type of file can't be used here"
        : maxSize !== undefined && file.size > maxSize
          ? `Larger than ${fileSize(maxSize)}`
          : room <= 0
            ? `Only ${maxFiles} ${maxFiles === 1 ? "file" : "files"} at a time`
            : undefined
      if (!error) room--
      let preview: string | undefined
      if (!error && file.type.startsWith("image/")) {
        preview = URL.createObjectURL(file)
        previews.current.add(preview)
      }
      return { id: crypto.randomUUID(), file, preview, progress: 0, state: error ? "refused" : "uploading", error }
    })
    setItems((all) => [...all, ...added])
    added.forEach((item) => item.state === "uploading" && void send(item.id, item.file))
  }

  function remove(item: UploadItem) {
    running.current.get(item.id)?.abort()
    running.current.delete(item.id)
    patch(item.id, { leaving: true })
    setTimeout(() => {
      setItems((all) => all.filter((other) => other.id !== item.id))
      if (!item.preview) return
      URL.revokeObjectURL(item.preview)
      previews.current.delete(item.preview)
    }, 180)
  }

  return (
    <div data-slot="file-upload" className={cn("w-full", className)} {...props}>
      <button
        type="button"
        disabled={disabled}
        data-over={over > 0 || undefined}
        onClick={() => input.current?.click()}
        onDragEnter={(event) => {
          event.preventDefault()
          depth.current++
          setOver(Math.max(1, event.dataTransfer.items.length))
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={() => {
          depth.current--
          if (depth.current <= 0) setOver((depth.current = 0))
        }}
        onDrop={(event) => {
          event.preventDefault()
          setOver((depth.current = 0))
          add(event.dataTransfer.files)
        }}
        className="group/drop flex w-full cursor-pointer flex-col items-center gap-1 rounded-xl border border-dashed border-input px-6 py-8 text-center text-sm transition-colors outline-none hover:border-foreground/30 hover:bg-muted/50 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 data-over:border-solid data-over:border-primary data-over:bg-primary/5"
      >
        <UploadIcon aria-hidden className="mb-2 size-5 text-muted-foreground transition-transform duration-200 ease-out group-data-over/drop:-translate-y-1 group-data-over/drop:text-primary motion-reduce:transform-none" />
        <span className="font-medium">{over > 0 ? `Let go to add ${over} ${over === 1 ? "file" : "files"}` : title}</span>
        <span className="text-muted-foreground">{hint ?? "or click to choose them"}</span>
      </button>
      <input
        ref={input}
        type="file"
        hidden
        accept={accept}
        multiple={multiple}
        onChange={(event) => {
          if (event.target.files) add(event.target.files)
          event.target.value = ""
        }}
      />
      {items.length > 0 && (
        <ul aria-label="Files" className="mt-1.5 flex flex-col">
          {items.map((item) => {
            const bad = item.state === "failed" || item.state === "refused"
            return (
              <li
                key={item.id}
                inert={item.leaving}
                className={cn("grid grid-rows-[1fr] transition-[grid-template-rows,opacity] duration-180 ease-out", item.leaving && "grid-rows-[0fr] opacity-0")}
              >
               <div className="min-h-0 overflow-hidden">
                <div className="relative isolate mt-1.5 flex animate-in items-center gap-3 overflow-hidden rounded-lg border bg-card p-2 pr-1.5 text-sm duration-200 fade-in-0 slide-in-from-top-1 motion-reduce:animate-none">
                {!bad && (
                  <span
                    aria-hidden
                    className={cn("absolute inset-y-0 left-0 -z-10 w-full origin-left bg-primary/10 transition-[scale,opacity] duration-300 ease-out", item.state === "done" && "opacity-0 delay-150")}
                    style={{ scale: `${item.progress} 1` }}
                  />
                )}
                <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-md bg-muted text-muted-foreground">
                  {item.preview ? <img src={item.preview} alt="" className="size-full object-cover" /> : <FileIcon aria-hidden className="size-4" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{item.file.name}</span>
                  <span className={cn("block truncate text-xs tabular-nums", bad ? "text-destructive" : "text-muted-foreground")}>
                    {bad ? item.error : item.state === "done" ? fileSize(item.file.size) : `${Math.round(item.progress * 100)}% of ${fileSize(item.file.size)}`}
                  </span>
                </span>
                {item.state === "done" && <Tick />}
                <span className="flex shrink-0">
                  {item.state === "failed" && (
                    <RowButton label={`Try ${item.file.name} again`} onClick={() => void send(item.id, item.file)}>
                      <RotateCwIcon />
                    </RowButton>
                  )}
                  <RowButton label={item.state === "uploading" ? `Stop ${item.file.name}` : `Remove ${item.file.name}`} onClick={() => remove(item)}>
                    <XIcon />
                  </RowButton>
                </span>
                </div>
               </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

/** Draws itself once, when the file has arrived. */
function Tick() {
  const [drawn, setDrawn] = React.useState(false)
  React.useEffect(() => {
    const frame = requestAnimationFrame(() => setDrawn(true))
    return () => cancelAnimationFrame(frame)
  }, [])
  return (
    <svg role="img" aria-label="Uploaded" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400">
      <path d="M4.5 12.5l5 5L19.5 7" pathLength={1} className={cn("transition-[stroke-dashoffset] duration-300 ease-out [stroke-dasharray:1_2]", drawn ? "[stroke-dashoffset:0]" : "[stroke-dashoffset:1.1]")} />
    </svg>
  )
}

function RowButton({ label, ...props }: React.ComponentProps<"button"> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className="grid size-8 cursor-pointer place-items-center rounded-md text-muted-foreground transition-colors outline-none hover:bg-foreground/10 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg]:size-4"
      {...props}
    />
  )
}

export { FileUpload, fileSize }
export type { UploadOptions }
