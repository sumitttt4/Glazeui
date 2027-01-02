import * as React from "react"

import * as Icons from "@/components/ui/animated-icons"
import { AnimatedNumber } from "@/components/ui/animated-number"
import { AskCard } from "@/components/ui/ask-card"
import { Button } from "@/components/ui/button"
import { Calendar, CalendarDayButton } from "@/components/ui/calendar"
import { NumberField } from "@/components/ui/number-field"
import { PalettePicker, type PaletteChoice } from "@/components/ui/palette-picker"
import { Slider } from "@/components/ui/slider"
import { StatusPill, type PillStatus } from "@/components/ui/status-pill"
import { Switch } from "@/components/ui/switch"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { UndoButton } from "@/components/ui/undo-button"
import AudioPlayerDemo from "@/examples/audio-player-demo"
import { cn } from "@/lib/utils"
import { Dish, Lemon, PAINT, Plate, Postcard, Record, Sign, TileFace } from "./things"

/*
 * The free components, each with something to move: every control changes the thing it is about.
 * They stand on the home page and, smaller, in the list of components.
 */

const GLIDE = "duration-500 ease-[cubic-bezier(.23,1,.32,1)] motion-reduce:transition-none"

/** Three pictures for the answer in the chat. */
export function Postcards() {
  return (
    <div className="mt-4 mb-1 flex pl-1">
      {(["tram", "museum", "ferry"] as const).map((of, i) => (
        <Postcard key={of} of={of} className={cn("w-[31%] max-w-[118px] transition-[translate,rotate] duration-200 ease-[cubic-bezier(.23,1,.32,1)] motion-reduce:transition-none pointer-fine:hover:z-10 pointer-fine:hover:-translate-y-2 pointer-fine:hover:rotate-0", ["-rotate-3", "translate-y-1.5 rotate-2", "-rotate-1"][i], i > 0 && "ml-[1.5%]")} />
      ))}
    </div>
  )
}

/** AudioPlayer: the record comes out of its sleeve and turns while it plays. */
export function Player() {
  const [playing, setPlaying] = React.useState(false)
  return (
    <div className="w-full max-w-md" onPlayCapture={() => setPlaying(true)} onPauseCapture={() => setPlaying(false)} onEndedCapture={() => setPlaying(false)}>
      <Record playing={playing} className="mx-auto mb-5 w-[38%] max-w-[136px] -translate-x-[22%]" />
      <AudioPlayerDemo />
    </div>
  )
}

const CHAIRS = [PAINT.red, PAINT.blue, PAINT.yellow, PAINT.green, PAINT.pink, PAINT.orange, PAINT.plum, PAINT.navy]

/** NumberField: everyone moves up when a guest is added. */
export function Table({ start = 5 }: { start?: number }) {
  const [guests, setGuests] = React.useState(start)
  return (
    <div className="grid w-full max-w-[250px] gap-5">
      <svg viewBox="-100 -100 200 200" role="img" aria-label={`A table for ${guests}`} className="mx-auto w-full max-w-[206px]">
        {CHAIRS.map((color, i) => {
          const here = i < guests
          return (
            <g key={color} className={cn("transition-[transform,opacity]", GLIDE)} style={{ transform: `rotate(${here ? (i * 360) / guests : 360}deg) scale(${here ? 1 : 0.9})`, opacity: here ? 1 : 0 }}>
              <rect x="-15" y="-97" width="30" height="27" rx="9" style={{ fill: color }} /><path d="M-15-88a9 9 0 0 1 9-9H6a9 9 0 0 1 9 9v2h-30Z" style={{ fill: `color-mix(in oklab, ${color} 74%, #0d0d1a)` }} />
            </g>
          )
        })}
        <circle r="74" fill={PAINT.orange} /><circle r="68" fill="#ffe2b0" />
        {CHAIRS.map((_, i) => {
          const here = i < guests, turn = here ? (i * 360) / guests : 360
          return (
            <g key={i} className={cn("transition-[transform,opacity]", GLIDE)} style={{ transform: `rotate(${turn}deg)`, opacity: here ? 1 : 0 }}>
              <g transform="translate(0 -48)"><g className={cn("transition-transform", GLIDE)} style={{ transform: `rotate(${-turn}deg)` }}><Plate i={i} r={guests > 6 ? 13.5 : 15} /></g></g>
            </g>
          )
        })}
        <circle r="16" fill={PAINT.blue} /><circle r="12.5" fill={PAINT.navy} />
        {[[-5, 2, -20], [5, -3, 30], [3, 6, 80]].map(([x, y, a]) => <ellipse key={a} cx={x} cy={y} rx="6.4" ry="4.8" fill={PAINT.yellow} transform={`rotate(${a} ${x} ${y})`} />)}
      </svg>
      <NumberField label="Guests" value={guests} onValueChange={(v) => v && setGuests(v)} min={1} max={8} />
    </div>
  )
}

export const FRIENDS: [string, string, boolean?][] = [["Ana", PAINT.red], ["Rui", PAINT.blue, true], ["Inês", PAINT.green], ["Tom", PAINT.plum, true], ["Mia", PAINT.orange], ["Leo", PAINT.navy], ["Zoe", "#c2457a", true], ["Sam", "#0c7f8c"]]

/** AskCard: three can't come on Friday, and on Saturday everyone can. */
export function Ask() {
  const [answer, setAnswer] = React.useState<string | null>(null)
  const moved = answer === "Move it"
  return (
    <div className="w-full max-w-sm">
      <div className="mb-5 flex justify-center">
        {FRIENDS.map(([name, color, away], i) => {
          const out = away && !moved
          return (
            <span key={name} title={name} className={cn("ring-card -ml-1.5 grid size-10 place-items-center rounded-full text-[13px] font-bold text-white ring-[3px] transition-[background-color,translate,scale,color] first:ml-0", GLIDE, out && "translate-y-2.5 scale-90 text-foreground/55")} style={{ background: out ? "color-mix(in oklab, var(--foreground) 15%, var(--card))" : color, transitionDelay: moved && away ? `${i * 25}ms` : undefined }}>
              {name[0]}
            </span>
          )
        })}
      </div>
      <AskCard className="!bg-card w-full" question={answer ? (moved ? "Saturday at eight, and all of you can come." : "Friday at eight, a table for five.") : "Three guests can't make Friday. Move the dinner to Saturday?"} eyebrow={answer ? "Decided" : undefined} options={answer ? ["Ask again"] : ["Move it", "Keep Friday"]} onAnswer={(a) => setAnswer(a === "Ask again" ? null : a)} />
    </div>
  )
}

const KEYS: [keyof typeof Icons, string][] = [
  ["BellIcon", "#e08a00"], ["HeartIcon", PAINT.red], ["SendIcon", PAINT.blue], ["CheckIcon", PAINT.green], ["SparklesIcon", PAINT.plum],
  ["LocationIcon", PAINT.brick], ["CalendarIcon", PAINT.navy], ["StarIcon", "#e08a00"], ["DownloadIcon", "#0c7f8c"], ["TrashIcon", PAINT.red],
  ["MailIcon", PAINT.orange], ["LockIcon", "#55555c"], ["RocketIcon", "#c2457a"], ["IdeaIcon", "#c98a00"], ["VolumeIcon", PAINT.green],
  ["GithubIcon", "#33343d"], ["WifiIcon", PAINT.blue], ["BookmarkIcon", PAINT.brick], ["EyeIcon", PAINT.plum], ["SettingsIcon", "#0c7f8c"],
]

/** AnimatedIcons: on keys that go down. */
export function Keys({ all }: { all?: boolean }) {
  return (
    <div className={cn("grid w-full", all ? "grid-cols-5 gap-x-3 gap-y-4" : "max-w-[300px] grid-cols-4 gap-x-3 gap-y-4 *:nth-[n+13]:hidden md:max-lg:grid-cols-5 md:*:nth-[-n+15]:grid lg:*:nth-[n+13]:grid")}>
      {KEYS.map(([name, color]) => {
        const Icon = Icons[name] as React.ComponentType<Icons.AnimatedIconProps>
        return (
          <span key={name} className="group/key grid aspect-square place-items-center rounded-[13px] text-white transition-[translate,box-shadow] duration-100 ease-out active:translate-y-1" style={{ background: color, "--side": `color-mix(in oklab, ${color} 66%, #0d0d1a)`, boxShadow: "0 4px 0 var(--side)" } as React.CSSProperties}>
            <Icon size={24} strokeWidth={2} />
          </span>
        )
      })}
    </div>
  )
}

const GLAZES: PaletteChoice[] = [
  { name: "Lisbon blue", color: "#2b61c9" }, { name: "Bottle green", color: "#0f8256" }, { name: "Yolk", color: "#eda414" }, { name: "Brick", color: "#cf432f" }, { name: "Plum", color: "#8f42ad" }, { name: "Rose", color: "#dc5e8b" },
]
const LAID = [0, 1, 3, 2, 0, 1, 3, 2, 3, 2, 0, 1, 3, 2, 0, 1, 0, 1, 3, 2, 0, 1, 3, 2]

/** PalettePicker: pick a glaze for the wall. Press a tile to turn it. */
export function Wall() {
  const [color, setColor] = React.useState(GLAZES[0].color)
  const [turns, setTurns] = React.useState(LAID)
  return (
    <div className="wall grid w-full max-w-[520px] gap-5">
      <div className="grid grid-cols-6 gap-[3px] overflow-hidden rounded-[12px] bg-[#d9d2c3] p-[3px] sm:grid-cols-8">
        {turns.map((t, i) => (
          <button key={i} type="button" aria-label={`Turn tile ${i + 1}`} onClick={() => setTurns((all) => all.map((x, k) => (k === i ? x + 1 : x)))} className="focus-visible:ring-foreground aspect-square cursor-pointer overflow-hidden rounded-[2px] outline-none focus-visible:z-10 focus-visible:ring-2">
            <svg viewBox="0 0 40 40" aria-hidden className="size-full transition-transform duration-300 ease-[cubic-bezier(.23,1,.32,1)] motion-reduce:transition-none [&_path]:transition-[fill] [&_path]:duration-300" style={{ transform: `rotate(${t * 90}deg)` }}><TileFace color={color || GLAZES[0].color} /></svg>
          </button>
        ))}
      </div>
      <PalettePicker label="Glaze" choices={GLAZES} value={color} onValueChange={setColor} />
    </div>
  )
}

const SCOOPS = [["Strawberry", "#ef6f8e"], ["Pistachio", "#8cc152"], ["Lemon", "#ffd44d"], ["Blueberry", "#6f6fd8"]] as const

/** ToggleGroup: every flavour that is on is a scoop. */
export function Cone() {
  const [on, setOn] = React.useState<string[]>(["Strawberry", "Pistachio", "Lemon"])
  return (
    <div className="grid w-full max-w-[260px] justify-items-center gap-5">
      <svg viewBox="0 0 120 190" role="img" aria-label={on.length ? `A cone with ${on.join(", ").toLowerCase()}` : "An empty cone"} className="h-[196px] lg:h-[250px]">
        <path d="M33 118h54L62 186a2.2 2.2 0 0 1-4 0Z" fill="#e3a04f" /><path d="m41 136 37-15M47 154l33-14M54 172l20-9M79 136 42 121M73 154l-33-14M66 172l-20-9" stroke="#b97527" strokeWidth="2.2" />
        {SCOOPS.map(([name, color]) => {
          const at = on.indexOf(name), here = at >= 0
          return (
            <g key={name} className="transition-[transform,opacity] duration-300 ease-[cubic-bezier(.34,1.36,.5,1)] motion-reduce:transition-none" style={{ transform: `translateY(${here ? 96 - at * 25 : 44}px)`, opacity: here ? 1 : 0 }}>
              <path d="M31 20a29 29 0 0 1 58 0c0 3-2.5 5-5 4.5s-3.5 4-7 3.5-4-3-7-2.5-3.5 5.5-7.5 5.5-4-4.5-7.5-5-4.5 3.5-8 3-3.5-4.5-6.5-4-9.5 0-9.5-5Z" style={{ fill: color }} />
              <path d="M43 11c2-6 6-9 11-10" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" opacity=".75" />
            </g>
          )
        })}
        <path d="M30 116a4 4 0 0 1 4-4h52a4 4 0 0 1 4 4v3a4 4 0 0 1-4 4H34a4 4 0 0 1-4-4Z" fill="#c98335" />
      </svg>
      <ToggleGroup aria-label="Flavours" variant="outline" multiple value={on} onValueChange={(v: string[]) => setOn(v)}>
        {SCOOPS.map(([name, color]) => <ToggleGroupItem key={name} value={name} aria-label={name} title={name} className="size-11"><span aria-hidden className={cn("size-5 rounded-full transition-[scale,opacity] duration-150", !on.includes(name) && "scale-75 opacity-45")} style={{ background: color }} /></ToggleGroupItem>)}
      </ToggleGroup>
    </div>
  )
}

const SKY: [number, string][] = [[6, "#f4a77c"], [8.5, "#a9dcf3"], [13, "#63bdec"], [16, "#8fcbe8"], [17.5, "#ffd08a"], [19, "#f58a4b"], [20.5, "#7a4aa5"], [22, "#172050"]]
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
function sky(hour: number) {
  const i = Math.max(1, SKY.findIndex(([h]) => h >= hour)), [a, from] = SKY[i - 1], [b, to] = SKY[i], t = (hour - a) / (b - a), x = rgb(from), y = rgb(to)
  return `rgb(${x.map((v, k) => Math.round(v + (y[k] - v) * t)).join(" ")})`
}
const HOUSES: [number, number, number, string, number][] = [[-4, 84, 42, PAINT.pink, 3], [36, 70, 36, "#fff3dc", 2], [70, 90, 40, PAINT.yellow, 3], [108, 62, 38, "#7fc4b4", 2], [144, 80, 44, "#fff3dc", 3], [186, 68, 40, PAINT.orange, 2], [224, 88, 40, PAINT.pink, 2]]
const clock = (h: number) => `${Math.floor(h)}:${String(Math.round((h % 1) * 60)).padStart(2, "0")}`

/** Slider: the day goes by outside. */
export function Outside() {
  const [hour, setHour] = React.useState(18)
  const t = (hour - 6) / 16, night = Math.min(1, Math.max(0, (hour - 19) / 2))
  return (
    <div className="grid w-full max-w-sm gap-5">
      <svg viewBox="0 0 260 168" role="img" aria-label={`Rooftops at ${clock(hour)}`} preserveAspectRatio="xMidYMax slice" className="w-full rounded-[14px] lg:h-[250px]">
        <rect width="260" height="168" style={{ fill: sky(hour) }} />
        {[[24, 22], [62, 40], [98, 16], [150, 32], [186, 14], [238, 30], [216, 52], [122, 50]].map(([x, y], i) => <circle key={x} cx={x} cy={y} r={i % 3 ? 1.1 : 1.7} fill="#fff" opacity={night} />)}
        <circle cx={20 + t * 220} cy={118 - Math.sin(Math.PI * Math.min(1, t * 1.05)) * 92} r="17" fill={hour > 17.5 ? "#ff5a36" : "#ffdf5e"} />
        <g style={{ opacity: night }}><circle cx="196" cy={92 - night * 52} r="13" fill="#fff6d8" /><circle cx="191" cy={88 - night * 52} r="3" fill="#e6d9ae" /><circle cx="200" cy={97 - night * 52} r="2" fill="#e6d9ae" /></g>
        {HOUSES.map(([x, y, w, color, n]) => (
          <g key={x} transform="translate(0 14)">
            <path d={`M${x} ${y}h${w}v110h-${w}z`} style={{ fill: `color-mix(in oklab, ${color} ${100 - night * 58}%, #151a45)` }} /><path d={`m${x - 3} ${y} ${w / 2 + 3}-15 ${w / 2 + 3} 15Z`} style={{ fill: `color-mix(in oklab, ${PAINT.brick} ${100 - night * 48}%, #151a45)` }} />
            {Array.from({ length: n * 4 }, (_, i) => {
              const lit = hour > 17.25 + ((x * 7 + i * 13 + 40) % 23) / 9
              return <rect key={i} x={x + w / 2 - (n * 11) / 2 + 2.5 + (i % n) * 11} y={y + 11 + Math.floor(i / n) * 19} width="6" height="10" rx="1" className="transition-[fill] duration-300" style={{ fill: lit ? "#ffd24a" : "#2b3a73" }} />
            })}
          </g>
        ))}
      </svg>
      <div className="flex items-center gap-4"><Slider aria-label="Time of day" min={6} max={22} step={0.25} value={hour} onValueChange={(v) => setHour(Array.isArray(v) ? v[0] : (v as number))} /><output className="w-11 shrink-0 text-right text-sm font-medium tabular-nums">{clock(hour)}</output></div>
    </div>
  )
}

type Plan = { day: number; sign: React.ComponentProps<typeof Sign>["of"]; name: string; note: string }
const PLANS: Plan[] = [{ day: 9, sign: "tram", name: "Tram 28, end to end", note: "Before the queue, at 8:00" }, { day: 14, sign: "fish", name: "Fish market", note: "They are gone by nine" }, { day: 20, sign: "song", name: "Fado at Mesa", note: "Two seats by the wall" }, { day: 24, sign: "swim", name: "Swim at Carcavelos", note: "Train from Cais do Sodré" }]

/** Calendar: what is on has its own sign, on the day and in the list. */
export function Month() {
  const [now] = React.useState(() => new Date())
  const [day, setDay] = React.useState<Date | undefined>(() => new Date(now.getFullYear(), now.getMonth(), 14))
  const mine = (d: Date) => (d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear() ? PLANS.find((p) => p.day === d.getDate()) : undefined)
  const on = day && mine(day)
  return (
    <div className="flex w-full max-w-[540px] items-center justify-center gap-6">
      <Calendar
        mode="single" defaultMonth={now} selected={day} onSelect={setDay} className="shrink-0 bg-transparent p-0 [--cell-size:--spacing(9.5)]"
        components={{
          DayButton: ({ children, day: d, modifiers, ...props }) => {
            const plan = modifiers.outside ? undefined : mine(d.date)
            return <CalendarDayButton day={d} modifiers={modifiers} {...props} className={cn(props.className, plan && "bg-transparent!")}>{plan ? <><Sign of={plan.sign} className={cn("rounded-[8px]", modifiers.selected ? "ring-foreground ring-offset-card size-[28px]! ring-2 ring-offset-2" : "size-[28px]!")} /><span className="sr-only">{children}, {plan.name}</span></> : children}</CalendarDayButton>
          },
        }}
      />
      <ul className="grid min-w-0 flex-1 gap-1 max-md:hidden">
        {PLANS.map((p) => (
          <li key={p.day}>
            <button type="button" aria-pressed={on === p} onClick={() => setDay(new Date(now.getFullYear(), now.getMonth(), p.day))} className="hover:bg-foreground/5 aria-pressed:bg-foreground/8 focus-visible:ring-ring flex w-full cursor-pointer items-center gap-3 rounded-[12px] px-2.5 py-2 text-left transition-colors duration-150 outline-none focus-visible:ring-2">
              <Sign of={p.sign} className="size-9 shrink-0" />
              <span className="min-w-0"><span className="block truncate text-[14px] font-medium">{p.name}</span><span className="text-muted-foreground block truncate text-[12.5px]">{p.note}</span></span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

const ORDER = [{ dish: "soup", name: "Green soup", ends: "Served", takes: 1400 }, { dish: "fish", name: "Sardines", ends: "Served", takes: 2300 }, { dish: "tart", name: "Custard tart", ends: "Served", takes: 1700 }] as const

/** StatusPill: an order on its way out of the kitchen. */
export function Kitchen() {
  const [at, setAt] = React.useState(1)
  const [running, setRunning] = React.useState(false)
  const box = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    const io = new IntersectionObserver(([e]) => setRunning(e.isIntersecting), { threshold: 0.4 })
    io.observe(box.current!)
    return () => io.disconnect()
  }, [])
  React.useEffect(() => {
    if (!running || at >= ORDER.length) return
    const timer = setTimeout(() => setAt(at + 1), ORDER[at].takes)
    return () => clearTimeout(timer)
  }, [at, running])
  return (
    <div ref={box} className="grid w-full max-w-sm gap-5">
      <ul className="grid gap-4">
        {ORDER.map((o, i) => {
          const [status, text]: [PillStatus, string] = i < at ? ["done", o.ends] : i === at ? ["working", "Cooking"] : ["waiting", "Next"]
          return (
            <li key={o.dish} className="flex items-center gap-3.5 text-[15px] font-medium">
              <Dish of={o.dish} className={cn("size-14 shrink-0 transition-[opacity,scale]", GLIDE, i > at && "scale-90 opacity-60")} />
              <span className="min-w-0 flex-1 truncate">{o.name}</span>
              <StatusPill status={status}>{text}</StatusPill>
            </li>
          )
        })}
      </ul>
      <Button variant="outline" size="sm" className="justify-self-center" disabled={at < ORDER.length} onClick={() => setAt(0)}>Order again</Button>
    </div>
  )
}

const PILE: [number, number, number][] = [[50, 112, 0], [26, 110, -12], [74, 111, 14], [38, 92, 20], [62, 92, -16], [17, 97, 30], [83, 97, -28], [50, 73, 8], [29, 77, -24], [71, 77, 22], [39, 56, 12], [61, 56, -10]]

/** AnimatedNumber: lemons in a bowl. */
export function Lemons() {
  const [n, setN] = React.useState(7)
  return (
    <div className="grid w-full max-w-[250px] justify-items-center">
      <div aria-hidden className="relative h-[146px] w-[200px] overflow-hidden">
        {PILE.map(([x, y, a], i) => (
          <Lemon key={i} className="absolute w-[54px] transition-[translate,opacity] duration-300 ease-[cubic-bezier(.34,1.3,.5,1)] motion-reduce:transition-none" style={{ left: `${x}%`, top: y - 32, rotate: `${a}deg`, marginLeft: -27, zIndex: 20 - i, translate: i < n ? "0 0" : "0 -56px", opacity: i < n ? 1 : 0, transitionDelay: i < n ? `${(i % 4) * 35}ms` : "0ms" }} />
        ))}
        <svg viewBox="0 0 200 50" className="absolute inset-x-0 bottom-0 z-30 w-full"><path d="M8 2h184c0 27-25 44-58 46H66C33 46 8 29 8 2Z" fill={PAINT.blue} /><path d="M14 18h172c-2 5-4 8-7 11H21c-3-3-5-6-7-11Z" fill="#fff" /><path d="M30 18l9 11 9-11 9 11 9-11 9 11 9-11 9 11 9-11 9 11 9-11 9 11 9-11 9 11 9-11 9 11 9-11" fill="none" stroke={PAINT.navy} strokeWidth="2.2" /></svg>
      </div>
      <p className="mt-4 flex items-baseline gap-2 text-4xl font-semibold tracking-[-0.04em] tabular-nums"><AnimatedNumber value={n} /><span className="text-muted-foreground text-base font-normal tracking-normal">{n === 1 ? "lemon" : "lemons"}</span></p>
      <div className="mt-4 flex gap-2"><Button variant="outline" size="sm" disabled={n === 0} onClick={() => setN((v) => Math.max(0, v - 4))}>Squeeze 4</Button><Button variant="outline" size="sm" disabled={n === PILE.length} onClick={() => setN((v) => Math.min(PILE.length, v + 5))}>Pick 5</Button></div>
    </div>
  )
}

const BULBS = [PAINT.red, PAINT.yellow, "#3fbf7f", "#4f8cff", PAINT.pink, PAINT.orange, PAINT.yellow, "#3fbf7f", PAINT.red, "#4f8cff"]

/** Switch: the lights over the table. */
export function Lights() {
  const [on, setOn] = React.useState(true)
  return (
    <div className="grid w-full max-w-[520px] gap-6">
      <svg viewBox="0 0 500 130" aria-hidden className="w-full overflow-visible">
        <path d="M-10 12C90 92 170 92 250 40S410-8 510 66" fill="none" stroke="currentColor" strokeWidth="3" className="text-foreground/35" />
        {[[-10, 12], [510, 66]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="6" fill="#8b8b93" />)}
        {BULBS.map((color, i) => {
          const t = (i + 0.5) / BULBS.length, left = t < 0.5, u = left ? t * 2 : t * 2 - 1, v = 1 - u
          const P = left ? [[-10, 12], [90, 92], [170, 92], [250, 40]] : [[250, 40], [330, -12], [410, -8], [510, 66]]
          const [x, y] = [0, 1].map((k) => v ** 3 * P[0][k] + 3 * v * v * u * P[1][k] + 3 * v * u * u * P[2][k] + u ** 3 * P[3][k])
          return (
            <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
              <rect x="-6" y="-2" width="12" height="11" rx="2.5" fill="#55555c" />
              <path d="M-7 9h14c5 5 8 10 8 17a15 15 0 0 1-30 0c0-7 3-12 8-17Z" className="transition-[fill] duration-200" style={{ fill: on ? color : "color-mix(in oklab, var(--foreground) 16%, var(--card))", transitionDelay: `${on ? i * 45 : 0}ms` }} />
              <path d="M-8 23c.5-4 2-7 4-9" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" className="transition-opacity duration-200" style={{ opacity: on ? 0.85 : 0.18, transitionDelay: `${on ? i * 45 : 0}ms` }} />
            </g>
          )
        })}
      </svg>
      <label className="mx-auto flex w-fit cursor-pointer items-center gap-3 text-[15px] font-medium"><Switch checked={on} onCheckedChange={setOn} />Lights in the courtyard</label>
    </div>
  )
}

/** UndoButton: the last piece of the cake, and a few seconds to put it back. */
export function Cake() {
  const [eaten, setEaten] = React.useState(false)
  return (
    <div className="grid w-full max-w-[250px] justify-items-center gap-5">
      <svg viewBox="0 0 200 128" role="img" aria-label={eaten ? "An empty plate" : "A piece of cake"} className="w-full max-w-[200px]">
        <ellipse cx="100" cy="106" rx="92" ry="18" className="fill-[#c7cdd8] dark:fill-[#8b919d]" /><ellipse cx="100" cy="101" rx="92" ry="18" fill="#fff" stroke="#c7cdd8" /><ellipse cx="100" cy="101" rx="68" ry="11" fill="none" stroke={PAINT.blue} strokeWidth="2" />
        {[[72, 101], [120, 105], [96, 98], [138, 98]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="4" ry="2" fill="#8a4a1c" className="transition-opacity duration-200" style={{ opacity: eaten ? 1 : 0 }} />)}
        <g className="transition-[transform,opacity] duration-300 ease-[cubic-bezier(.23,1,.32,1)] motion-reduce:transition-none" style={{ transform: eaten ? "translateY(-16px)" : "none", opacity: eaten ? 0 : 1 }}>
          <path d="M44 52 158 40v54L60 104a16 16 0 0 1-16-15Z" fill="#7a3f22" /><path d="M44 62 158 50v10L44 72ZM44 80 158 68v10L44 90Z" fill="#fff0dc" />
          <path d="M44 52 142 22c9 0 16 8 16 18L44 54Z" fill="#ef6f8e" /><path d="M44 52 158 40v8c-7 1-7 8-13 8s-6-6-13-5-6 9-13 10-7-7-13-6-6 8-13 9-7-6-13-5-7 7-13 7-7-4-23-1Z" fill="#ef6f8e" />
          <path d="M104 20c0-9 6-14 13-13s12 7 10 15-8 12-14 11-9-6-9-13Z" fill={PAINT.red} /><path d="M108 9c4-6 12-7 17-3-4 1-5 2-7 5-4-3-6-3-10-2Z" fill={PAINT.leaf} />{[[111, 17], [118, 15], [115, 24], [122, 21]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.1" fill="#ffd9a0" />)}
        </g>
      </svg>
      <UndoButton variant="outline" done="Delicious" undo="Put it back" onAct={() => setEaten(true)} onUndo={() => setEaten(false)} onCommit={() => window.setTimeout(() => setEaten(false), 1600)}>Eat the last piece</UndoButton>
    </div>
  )
}
