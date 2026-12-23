"use client"

import * as React from "react"
import { PauseIcon, PlayIcon } from "lucide-react"

import { cn } from "@/lib/utils"

const BARS = 64
const SPEEDS = [1, 1.25, 1.5, 2]

const clock = (seconds: number) => {
  const s = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`
}

/** Reads a recording and gives back how loud it is along the way, from 0 to 1. */
async function readPeaks(src: string, bars: number, signal: AbortSignal) {
  const data = await (await fetch(src, { signal })).arrayBuffer()
  const audio = await new OfflineAudioContext(1, 1, 44_100).decodeAudioData(data)
  const samples = audio.getChannelData(0)
  const size = Math.max(1, Math.floor(samples.length / bars))
  const loud = Array.from({ length: bars }, (_, i) => {
    let sum = 0
    for (let j = i * size; j < (i + 1) * size; j++) sum += (samples[j] ?? 0) ** 2
    return Math.sqrt(sum / size)
  })
  const top = Math.max(...loud, 0.0001)
  return loud.map((v) => v / top)
}

/** The same shape in fewer bars, keeping the loudest of each few. */
function fit(shape: number[], bars: number) {
  if (shape.length <= bars) return shape
  return Array.from({ length: bars }, (_, i) =>
    Math.max(...shape.slice(Math.floor((i * shape.length) / bars), Math.floor(((i + 1) * shape.length) / bars)))
  )
}

/**
 * A recording you can see: the shape is read from the sound itself, and dragging along it moves
 * through. Point at it first and it says what time you would land on. Arrow keys skip five seconds. Starting one player pauses the others on the page.
 *
 * The shape needs the file to be readable from your page (same address, or CORS). Pass `peaks` to
 * draw it without reading the file; without either, it plays with a flat line.
 */
function AudioPlayer({
  src,
  title,
  note,
  peaks,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "title"> & {
  src: string
  title?: React.ReactNode
  note?: React.ReactNode
  /** How loud it is along the way, from 0 to 1. */
  peaks?: number[]
}) {
  const audio = React.useRef<HTMLAudioElement>(null)
  const track = React.useRef<HTMLDivElement>(null)
  const [read, setRead] = React.useState<number[]>()
  const [playing, setPlaying] = React.useState(false)
  const [failed, setFailed] = React.useState(false)
  const [time, setTime] = React.useState(0)
  const [length, setLength] = React.useState(0)
  const [speed, setSpeed] = React.useState(1)
  const [room, setRoom] = React.useState(BARS)
  // Where the pointer is along the sound, from 0 to 1.
  const [aim, setAim] = React.useState<number>()
  const shape = fit(peaks ?? read ?? Array<number>(BARS).fill(0), room)
  const at = length > 0 ? time / length : 0

  React.useEffect(() => {
    setFailed(false)
    setTime(0)
    if (peaks) return
    const job = new AbortController()
    setRead(undefined)
    readPeaks(src, BARS, job.signal).then((v) => !job.signal.aborted && setRead(v), () => {})
    return () => job.abort()
  }, [src, peaks])

  React.useEffect(() => {
    if (!track.current) return
    const watch = new ResizeObserver(([entry]) => setRoom(Math.max(12, Math.floor(entry.contentRect.width / 5))))
    watch.observe(track.current)
    return () => watch.disconnect()
  }, [])

  // timeupdate fires four times a second, which looks like stutter, so follow each frame instead.
  React.useEffect(() => {
    if (!playing) return
    let frame = requestAnimationFrame(function follow() {
      if (audio.current) setTime(audio.current.currentTime)
      frame = requestAnimationFrame(follow)
    })
    return () => cancelAnimationFrame(frame)
  }, [playing])

  function seek(to: number) {
    if (!audio.current || !length) return
    const next = Math.min(length, Math.max(0, to))
    audio.current.currentTime = next
    setTime(next)
  }
  function seekTo(clientX: number) {
    const box = track.current?.getBoundingClientRect()
    if (box) seek(((clientX - box.left) / box.width) * length)
  }
  function toggle() {
    const el = audio.current
    if (!el) return
    if (!el.paused) return el.pause()
    document.querySelectorAll<HTMLAudioElement>("[data-slot=audio-player] audio").forEach((other) => other !== el && other.pause())
    el.playbackRate = speed
    el.play().catch(() => setFailed(true))
  }

  return (
    <div data-slot="audio-player" className={cn("flex w-full items-center gap-3 rounded-2xl border bg-card p-3 text-card-foreground", className)} {...props}>
      <audio
        ref={audio}
        src={src}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onLoadedMetadata={(event) => setLength(event.currentTarget.duration)}
        onDurationChange={(event) => setLength(event.currentTarget.duration)}
        onError={() => setFailed(true)}
      />
      <button
        type="button"
        onClick={toggle}
        disabled={failed}
        aria-label={playing ? "Pause" : "Play"}
        className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-foreground text-background transition-[scale] duration-150 outline-none hover:scale-105 focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-95 disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4 [&_svg]:fill-current"
      >
        {/* Both are always there; one turns into the other. */}
        <PlayIcon className={cn("col-start-1 row-start-1 translate-x-px transition-[opacity,scale] duration-200 ease-out", playing && "scale-50 opacity-0")} />
        <PauseIcon className={cn("col-start-1 row-start-1 transition-[opacity,scale] duration-200 ease-out", !playing && "scale-50 opacity-0")} />
      </button>
      <div className="min-w-0 flex-1">
        {(title || note) && (
          <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
            <span className="truncate font-medium">{title}</span>
            <span className="shrink-0 text-xs text-muted-foreground">{note}</span>
          </div>
        )}
        <div
          ref={track}
          role="slider"
          tabIndex={0}
          aria-label="Position"
          aria-valuemin={0}
          aria-valuemax={Math.round(length)}
          aria-valuenow={Math.round(time)}
          aria-valuetext={`${clock(time)} of ${clock(length)}`}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId)
            seekTo(event.clientX)
          }}
          onPointerMove={(event) => {
            if (event.currentTarget.hasPointerCapture(event.pointerId)) seekTo(event.clientX)
            const box = event.currentTarget.getBoundingClientRect()
            setAim(Math.min(1, Math.max(0, (event.clientX - box.left) / box.width)))
          }}
          onPointerLeave={() => setAim(undefined)}
          onPointerUp={(event) => event.pointerType !== "mouse" && setAim(undefined)}
          onKeyDown={(event) => {
            const to = { ArrowLeft: time - 5, ArrowDown: time - 5, ArrowRight: time + 5, ArrowUp: time + 5, Home: 0, End: length }[event.key]
            if (to === undefined && event.key !== " ") return
            event.preventDefault()
            if (to === undefined) toggle()
            else seek(to)
          }}
          className="relative flex h-9 cursor-pointer touch-none items-center gap-[2px] rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {aim !== undefined && length > 0 && (
            <span aria-hidden className="pointer-events-none absolute inset-y-0 z-10 w-px bg-foreground" style={{ left: `${aim * 100}%` }}>
              <span className="absolute bottom-full left-1/2 -translate-x-1/2 rounded-md bg-foreground px-1.5 py-0.5 text-xs font-medium text-background tabular-nums">{clock(aim * length)}</span>
            </span>
          )}
          {shape.map((v, i) => {
            // How much of this bar has been played, so the edge moves smoothly through it.
            const done = Math.min(1, Math.max(0, at * shape.length - i))
            // Between here and there: what a click would skip.
            const between = aim !== undefined && i >= Math.min(at, aim) * shape.length - 1 && i < Math.max(at, aim) * shape.length
            return (
              <span key={i} aria-hidden className={cn("relative min-w-0 flex-1 overflow-hidden rounded-full bg-foreground/20 transition-[height] duration-500 ease-out", between && "bg-foreground/45")} style={{ height: `${Math.max(8, v * 100)}%` }}>
                <span className="absolute inset-0 origin-left bg-primary" style={{ transform: `scaleX(${done})` }} />
              </span>
            )
          })}
        </div>
        <div className="mt-0.5 flex h-7 items-center justify-between text-xs text-muted-foreground tabular-nums">
          {failed ? (
            <span role="alert" className="text-destructive">This recording can&rsquo;t be played</span>
          ) : (
            <span><span className="text-foreground">{clock(time)}</span> / {clock(length)}</span>
          )}
          <button
            type="button"
            aria-label={`Speed ${speed}×, change it`}
            onClick={() => {
              const next = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]
              setSpeed(next)
              if (audio.current) audio.current.playbackRate = next
            }}
            className="-mr-2 h-7 min-w-11 cursor-pointer rounded-md px-2 text-right font-medium transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <span key={speed} className="inline-block animate-in duration-150 fade-in-0 slide-in-from-bottom-1 motion-reduce:animate-none">{speed}×</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export { AudioPlayer }
