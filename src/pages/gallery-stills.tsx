import * as React from "react"
import { CalendarIcon, CheckIcon, ChevronDownIcon, CopyIcon, PencilIcon, SearchIcon, ShareIcon, Trash2Icon } from "lucide-react"

import { cn } from "@/lib/utils"
import { AudioWaveform, useSimulatedLevels } from "@/components/ui/audio-waveform"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { ChatWindow, type ChatMessage } from "@/components/ui/chat-window"
import { Input } from "@/components/ui/input"
import { Kbd } from "@/components/ui/kbd"
import { LiveTranscript } from "@/components/ui/live-transcript"
import { StreamingText } from "@/components/ui/streaming-text"
import { VoiceOrb } from "@/components/ui/voice-orb"
import { DEMO_MODELS, demoRespond } from "@/lib/demo-ai"
import { Postcards } from "@/site/day"
import { SCENES } from "./gallery-scenes"

/*
 * What opens over the page can't open inside a tile, and would be a lone button there. These are drawn
 * open, on the same surfaces, for looking at only: the real thing is one click away.
 */

const over = "bg-popover text-popover-foreground text-sm ring-1 ring-foreground/10"

/** The page behind, dimmed, with the piece in front of it. */
function Behind({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("absolute inset-0 flex bg-black/10 p-6 dark:bg-white/[.03]", className)}>{children}</div>
}

function Words({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <p className="text-base leading-snug font-semibold tracking-[-0.01em]">{title}</p>
      <p className="text-muted-foreground text-sm">{children}</p>
    </div>
  )
}

function DialogStill() {
  return (
    <Behind className="items-center justify-center">
      <div className={cn(over, "grid w-full max-w-[320px] gap-4 rounded-xl p-4 shadow-xl")}>
        <Words title="Name this trip">Everyone you invite will see it.</Words>
        <Input readOnly value="Lisbon in March" aria-label="Name" />
        <div className="flex justify-end gap-2"><Button variant="outline" size="sm">Cancel</Button><Button size="sm">Save</Button></div>
      </div>
    </Behind>
  )
}

function AlertDialogStill() {
  return (
    <Behind className="items-center justify-center">
      <div className={cn(over, "grid w-full max-w-[320px] gap-4 rounded-xl p-4 shadow-xl")}>
        <Words title="Delete 14 photos?">They leave every album, and can&rsquo;t be brought back.</Words>
        <div className="flex justify-end gap-2"><Button variant="outline" size="sm">Keep them</Button><Button variant="destructive" size="sm">Delete</Button></div>
      </div>
    </Behind>
  )
}

function DrawerStill() {
  return (
    <Behind className="items-end justify-center pb-0">
      <div className={cn(over, "w-full rounded-t-2xl px-5 pt-3 pb-5 text-center shadow-xl")}>
        <div className="bg-muted-foreground/30 mx-auto mb-4 h-1 w-10 rounded-full" />
        <p className="text-base font-semibold">Table for</p>
        <p className="my-3 text-5xl font-medium tracking-[-0.04em] tabular-nums">6</p>
        <Button className="w-full">Book it</Button>
      </div>
    </Behind>
  )
}

function SheetStill() {
  return (
    <Behind className="justify-end p-0">
      <div className={cn(over, "flex h-full w-[230px] flex-col gap-4 p-5 shadow-xl")}>
        <Words title="Your details">Shown on every booking.</Words>
        <Input readOnly value="Ada Moreau" aria-label="Name" />
        <Input readOnly value="Window seat" aria-label="Seat" />
        <Button className="mt-auto w-full">Save</Button>
      </div>
    </Behind>
  )
}

function PopoverStill() {
  return (
    <div className="flex flex-col items-center gap-2">
      <Button variant="outline" size="sm">Share</Button>
      <div data-slot="popover-content" className={cn(over, "grid w-60 gap-3 rounded-lg p-3 shadow-md")}>
        <div><p className="font-medium">Anyone with the link</p><p className="text-muted-foreground text-xs">can look, not change</p></div>
        <div className="flex gap-2"><Input readOnly value="glaze.link/lisbon" aria-label="Link" className="h-8 min-w-0" /><Button size="sm">Copy</Button></div>
      </div>
    </div>
  )
}

function TooltipStill() {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="bg-foreground text-background relative flex items-center gap-2 rounded-md py-1.5 pr-1.5 pl-3 text-xs">
        Copy link <Kbd className="bg-background/20 text-background">C</Kbd>
        <span className="bg-foreground absolute -bottom-1 left-1/2 size-2.5 -translate-x-1/2 rotate-45 rounded-[2px]" />
      </div>
      <Button variant="outline" size="icon"><CopyIcon /></Button>
    </div>
  )
}

type Row = { icon?: React.ReactNode; name: string; end?: React.ReactNode; on?: boolean; bad?: boolean } | "line"
function Menu({ slot, rows, className }: { slot: string; rows: Row[]; className?: string }) {
  return (
    <div data-slot={slot} className={cn(over, "w-44 rounded-lg p-1 shadow-md", className)}>
      {rows.map((row, i) =>
        row === "line" ? <div key={i} className="bg-border -mx-1 my-1 h-px" /> : (
          <div key={i} className={cn("flex items-center gap-2 rounded-md px-1.5 py-1 [&_svg]:size-4 [&_svg]:shrink-0", row.on && "bg-accent text-accent-foreground", row.bad && "text-destructive")}>
            {row.icon}<span className="flex-1 truncate">{row.name}</span>
            {row.end && <span className="text-muted-foreground flex text-xs tracking-widest">{row.end}</span>}
          </div>
        )
      )}
    </div>
  )
}
const FILE: Row[] = [
  { icon: <PencilIcon />, name: "Rename", end: "⌘R" },
  { icon: <CopyIcon />, name: "Duplicate", end: "⌘D", on: true },
  { icon: <ShareIcon />, name: "Share" },
  "line",
  { icon: <Trash2Icon />, name: "Delete", bad: true },
]

function DropdownStill() {
  return <div className="flex flex-col items-start gap-1.5"><Button variant="outline" size="sm">Actions <ChevronDownIcon /></Button><Menu slot="dropdown-menu-content" rows={FILE} /></div>
}
function ContextStill() {
  return (
    <div className="border-border relative h-full w-full rounded-xl border border-dashed">
      <span className="text-muted-foreground absolute top-3 left-4 text-xs">Right click</span>
      <Menu slot="context-menu-content" rows={FILE} className="absolute top-9 left-14" />
    </div>
  )
}

function Trigger({ children, icon }: { children: React.ReactNode; icon?: React.ReactNode }) {
  return <div className="border-input bg-card flex h-8 items-center gap-2 rounded-lg border px-2.5 text-sm shadow-xs [&_svg]:size-4">{icon}<span className="flex-1 truncate">{children}</span><ChevronDownIcon className="text-muted-foreground" /></div>
}
const tick = <CheckIcon className="text-foreground size-4" />
function SelectStill() {
  return <div className="grid w-44 gap-1.5"><Trigger>Window seat</Trigger><Menu slot="select-content" rows={[{ name: "Aisle seat" }, { name: "Window seat", on: true, end: tick }, { name: "Quiet car" }, { name: "Any seat" }]} /></div>
}
function ComboboxStill() {
  return (
    <div className="grid w-48 gap-1.5">
      <div className="border-ring ring-ring/20 bg-card flex h-8 items-center gap-2 rounded-lg border px-2.5 text-sm ring-3"><SearchIcon className="text-muted-foreground size-4" />por</div>
      <Menu slot="combobox-content" className="w-48" rows={[{ name: "Porto", on: true }, { name: "Portland" }, { name: "Port Louis" }]} />
    </div>
  )
}
function ModelsStill() {
  return (
    <Menu slot="popover-content" className="w-60" rows={DEMO_MODELS.slice(0, 4).map((model, i) => ({
      name: model.name,
      on: i === 1,
      end: i === 1 ? tick : undefined,
      icon: <span className="size-2.5 rounded-full" style={{ background: ["#6366f1", "#a855f7", "#0ea5e9", "#f59e0b"][i] }} />,
    }))} />
  )
}

function RangeStill() {
  // A month that does not move, so the tile looks the same every day.
  const month = new Date(2026, 2, 1)
  return (
    <div className="grid justify-items-center gap-2">
      <div className="w-full"><Trigger icon={<CalendarIcon className="text-muted-foreground" />}>Mar 9 to Mar 13</Trigger></div>
      <div className={cn(over, "rounded-lg shadow-md")}><Calendar mode="range" month={month} selected={{ from: new Date(2026, 2, 9), to: new Date(2026, 2, 13) }} /></div>
    </div>
  )
}

const TALK: ChatMessage[] = [
  { id: "1", role: "user", content: "One slow day in Lisbon?" },
  { id: "2", role: "assistant", content: "Tram 28 for coffee, the tile museum, then the ferry to dinner.", extra: <Postcards /> },
]
function ChatStill() {
  return <ChatWindow respond={demoRespond} initialMessages={TALK} title="A day in Lisbon" className="h-full max-w-none" />
}

/** Alive where there is a pointer; still on a phone, where its glow would hold up every other tile. */
function OrbStill() {
  const [live] = React.useState(() => window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches)
  const levels = useSimulatedLevels(live, 28)
  const shown = live ? levels : REST
  return (
    <div className={cn("flex flex-col items-center gap-5", !live && "**:animate-none!")}>
      <VoiceOrb state={live ? "listening" : "idle"} level={live ? (levels.reduce((a, b) => a + b, 0) / levels.length) * 1.6 : 0} size={104} />
      <AudioWaveform levels={shown} height={22} className="w-44" />
    </div>
  )
}
const REST = Array.from({ length: 28 }, (_, i) => Math.exp(-((i / 28 - 0.45) ** 2) / 0.05) * (0.55 + 0.4 * Math.abs(Math.sin(i * 1.9))))

function StreamStill() {
  const [round, setRound] = React.useState(0)
  React.useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const id = window.setInterval(() => setRound((n) => n + 1), 7000)
    return () => window.clearInterval(id)
  }, [])
  return <div className="min-h-[6.5em] w-full text-[17px]"><StreamingText key={round} text="Take the early train. The light over the river is best before nine, and the bakery by the station opens at seven." speed={22} className="leading-[1.6]" /></div>
}

function TranscriptStill() {
  return (
    <LiveTranscript className="h-full w-full" listening interim="and somewhere we can" segments={[
      { id: "1", at: 2, speaker: "Ada", text: "Shall we do Saturday instead?" },
      { id: "2", at: 6, speaker: "Noor", text: "Saturday works. Eight o'clock," },
    ]} />
  )
}

export const STILLS: Record<string, React.ComponentType> = {
  dialog: DialogStill, "alert-dialog": AlertDialogStill, drawer: DrawerStill, sheet: SheetStill, popover: PopoverStill,
  tooltip: TooltipStill, "dropdown-menu": DropdownStill, "context-menu": ContextStill,
  select: SelectStill, combobox: ComboboxStill, "model-picker": ModelsStill,
  "date-range-picker": RangeStill, "chat-window": ChatStill, "voice-orb": OrbStill, "streaming-text": StreamStill,
  "live-transcript": TranscriptStill, ...SCENES,
}
