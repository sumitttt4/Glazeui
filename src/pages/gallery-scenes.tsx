import * as React from "react"
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, MoreHorizontalIcon, PlusIcon } from "lucide-react"
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts"

import { Attachment, AttachmentContent, AttachmentDescription, AttachmentGroup, AttachmentMedia, AttachmentTitle } from "@/components/ui/attachment"
import { Avatar, AvatarBadge, AvatarFallback } from "@/components/ui/avatar"
import { Bubble, BubbleContent, BubbleReactions } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, type ChartConfig } from "@/components/ui/chart"
import { Checkbox } from "@/components/ui/checkbox"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item"
import { Message, MessageAvatar, MessageContent } from "@/components/ui/message"
import { Progress } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import { Ask, Cake, Cone, FRIENDS, Keys, Kitchen, Lemons, Lights, Month, Outside, Player, Table, Wall } from "@/site/day"
import { Dish, PAINT, Picture, Sign } from "@/site/things"

/*
 * Components in their tiles with something real in them. The ones from the home page are the same here;
 * the rest are the component itself with a picture, a face or a plate of food.
 */

const face = (i: number, className?: string) => (
  <Avatar key={i} className={className}><AvatarFallback className="font-bold text-white" style={{ background: FRIENDS[i][1] }}>{FRIENDS[i][0][0]}</AvatarFallback></Avatar>
)

function Faces() {
  return (
    <div className="grid justify-items-center gap-6">
      <Avatar className="size-20"><AvatarFallback className="text-3xl font-bold text-white" style={{ background: PAINT.red }}>A</AvatarFallback><AvatarBadge className="size-5! bg-[#22a06b]!" /></Avatar>
      <div className="flex -space-x-2 *:ring-card *:ring-[3px]">{[1, 2, 4, 3, 6].map((i) => face(i, "size-11"))}<span className="bg-muted grid size-11 place-items-center rounded-full text-[13px] font-semibold">+3</span></div>
    </div>
  )
}

function Cards() {
  return (
    <Card className="w-full max-w-[320px] gap-4 overflow-hidden pt-0 pb-5">
      <Picture of="ferry" className="aspect-[16/8.5] w-full" />
      <CardHeader><CardTitle>Ferry to Cacilhas</CardTitle><CardDescription>Ten minutes, every half an hour until one at night.</CardDescription></CardHeader>
      <CardContent><Button className="w-full">Get a ticket</Button></CardContent>
    </Card>
  )
}

function Slides() {
  return (
    <div className="grid w-full justify-items-center gap-5">
      <div className="flex items-center justify-center gap-4">
        <Picture of="tram" className="h-[212px] w-[150px] rounded-2xl opacity-60" /><Picture of="ferry" className="h-[250px] w-[190px] rounded-2xl" /><Picture of="museum" className="h-[212px] w-[150px] rounded-2xl opacity-60" />
      </div>
      <div className="flex items-center gap-4"><Button variant="outline" size="icon"><ArrowLeftIcon /></Button><span className="flex gap-1.5">{[0, 1, 2].map((i) => <i key={i} className={cn("size-2 rounded-full", i === 1 ? "bg-foreground w-5" : "bg-foreground/25")} />)}</span><Button variant="outline" size="icon"><ArrowRightIcon /></Button></div>
    </div>
  )
}

function Ratios() {
  return (
    <div className="text-muted-foreground flex w-full items-end gap-3 text-xs">
      {([["16 / 9", 16 / 9, "ferry"], ["1 / 1", 1, "museum"], ["3 / 4", 3 / 4, "tram"]] as const).map(([name, ratio, of]) => (
        <div key={name} className="text-center" style={{ flex: ratio }}><Picture of={of} className="w-full rounded-lg" style={{ aspectRatio: ratio }} /><span className="mt-2 block tabular-nums">{name}</span></div>
      ))}
    </div>
  )
}

function Items() {
  return (
    <div className="grid w-full gap-3">
      {([["soup", "Green soup", "Kale, potato, a slice of chouriço", "€6"], ["fish", "Sardines", "Six, from the grill", "€14"], ["tart", "Custard tart", "Still warm", "€2"]] as const).map(([of, name, note, price]) => (
        <Item key={of} variant="outline" className="flex-nowrap py-3">
          <ItemMedia><Dish of={of} className="size-11" /></ItemMedia>
          <ItemContent className="min-w-0"><ItemTitle>{name}</ItemTitle><ItemDescription className="truncate">{note}</ItemDescription></ItemContent>
          <ItemActions className="tabular-nums">{price}</ItemActions>
        </Item>
      ))}
    </div>
  )
}

function Files() {
  return (
    <AttachmentGroup className="w-full justify-center overflow-visible">
      {([["tram", "tram-28.jpg", "1.1 MB"], ["museum", "tiles.jpg", "820 KB"], ["ferry", "ferry.jpg", "940 KB"]] as const).map(([of, name, size]) => (
        <Attachment key={of} orientation="vertical">
          <AttachmentMedia variant="image"><Picture of={of} className="size-full!" /></AttachmentMedia>
          <AttachmentContent><AttachmentTitle>{name}</AttachmentTitle><AttachmentDescription>{size}</AttachmentDescription></AttachmentContent>
        </Attachment>
      ))}
    </AttachmentGroup>
  )
}

function Upload() {
  return (
    <div className="flex w-full items-center gap-4">
      <Picture of="ferry" className="size-16 shrink-0 rounded-xl" />
      <div className="min-w-0 flex-1"><p className="mb-2.5 flex justify-between text-sm"><span className="font-medium">ferry-at-seven.jpg</span><span className="text-muted-foreground tabular-nums">68%</span></p><Progress aria-label="Upload" value={68} /></div>
    </div>
  )
}

function Talk() {
  return (
    <div className="flex w-full max-w-[380px] flex-col gap-4">
      <Message><MessageAvatar>{face(0)}</MessageAvatar><MessageContent><Bubble variant="muted"><BubbleContent>We made the last ferry!</BubbleContent></Bubble><Picture of="ferry" className="aspect-[16/8] w-[220px] rounded-2xl" /></MessageContent></Message>
      <Message align="end"><MessageAvatar>{face(3)}</MessageAvatar><MessageContent><Bubble><BubbleContent>Save me a window seat.</BubbleContent><BubbleReactions aria-label="Reactions"><span>🧡</span></BubbleReactions></Bubble></MessageContent></Message>
    </div>
  )
}

const SAID: [number, string][] = [[2, "Sardines or soup tonight?"], [4, "Sardines. I already told the kitchen."], [1, "Then I’ll bring the lemons."], [6, "And I’ll bring the cake."]]
function Group() {
  return (
    <div className="border-border flex w-full max-w-[400px] flex-col rounded-2xl border">
      <p className="border-border flex items-center justify-between border-b px-4 py-3 text-sm font-semibold">Dinner on Saturday<span className="text-muted-foreground font-normal">4 here</span></p>
      <div className="grid gap-3.5 p-4">{SAID.map(([i, text]) => <Message key={i}><MessageAvatar>{face(i)}</MessageAvatar><MessageContent><Bubble variant="muted"><BubbleContent>{text}</BubbleContent></Bubble></MessageContent></Message>)}</div>
    </div>
  )
}

function Bubbles() {
  return (
    <div className="flex w-full max-w-[360px] flex-col gap-3">
      <Bubble variant="muted"><BubbleContent>Strawberry or pistachio?</BubbleContent></Bubble>
      <Bubble align="end"><BubbleContent>Both. And lemon on top.</BubbleContent><BubbleReactions aria-label="Reactions"><span>🍋</span><span>🍓</span></BubbleReactions></Bubble>
      <Bubble variant="muted" className="mt-4"><BubbleContent>Two spoons, then.</BubbleContent></Bubble>
    </div>
  )
}

function Days() {
  return (
    <Tabs defaultValue="Evening" className="w-full items-center">
      <TabsList><TabsTrigger value="Morning">Morning</TabsTrigger><TabsTrigger value="Noon">Noon</TabsTrigger><TabsTrigger value="Evening">Evening</TabsTrigger></TabsList>
      <TabsContent value="Evening" className="w-full"><Picture of="ferry" className="mt-2 h-[170px] w-full rounded-2xl" /></TabsContent>
    </Tabs>
  )
}

function Panes() {
  const grip = <span className="bg-foreground/60 h-7 w-1 rounded-full" />
  return (
    <div className="flex h-[230px] w-full gap-1 overflow-hidden">
      <Picture of="tram" className="min-w-0 flex-[1.15] rounded-l-2xl rounded-r-md" /><span className="grid w-3 place-items-center">{grip}</span>
      <div className="flex min-w-0 flex-1 flex-col gap-1"><Picture of="museum" className="min-h-0 w-full flex-1 rounded-md rounded-tr-2xl" /><span className="grid h-3 place-items-center *:rotate-90">{grip}</span><Picture of="ferry" className="min-h-0 w-full flex-[1.5] rounded-md rounded-br-2xl" /></div>
    </div>
  )
}

function Packed() {
  return (
    <div className="grid w-full max-w-[280px] gap-4">
      {([["swim", "Towel", true], ["tram", "Tram tickets", true], ["song", "Record for Ana", false], ["fish", "Cool bag", false]] as const).map(([of, name, done]) => (
        <span key={of} className="flex items-center gap-3 text-[15px] font-medium"><Checkbox aria-label={name} defaultChecked={done} /><Sign of={of} className="size-8" /><span className={cn(done && "text-muted-foreground line-through")}>{name}</span></span>
      ))}
    </div>
  )
}

function Flavour() {
  return (
    <RadioGroup defaultValue="Pistachio" className="w-fit gap-4">
      {[["Strawberry", "#ef6f8e"], ["Pistachio", "#8cc152"], ["Lemon", "#ffd44d"]].map(([name, color]) => <span key={name} className="flex items-center gap-3 text-[15px] font-medium"><RadioGroupItem value={name} aria-label={name} /><i className="size-6 rounded-full" style={{ background: color }} />{name}</span>)}
    </RadioGroup>
  )
}

function Nothing() {
  return (
    <Empty className="p-0!">
      <svg viewBox="0 0 200 62" aria-hidden className="w-32"><path d="M8 12h184c0 24-25 40-58 43H66C33 52 8 36 8 12Z" fill={PAINT.blue} /><ellipse cx="100" cy="12" rx="92" ry="10" fill={PAINT.navy} /><path d="M17 27h166c-2 5-5 9-8 12H25c-3-3-6-7-8-12Z" fill="#fff" /></svg>
      <EmptyHeader><EmptyTitle>No lemons left</EmptyTitle><EmptyDescription>The tree behind the kitchen is full of them.</EmptyDescription></EmptyHeader>
      <EmptyContent><Button size="sm"><PlusIcon />Pick some</Button></EmptyContent>
    </Empty>
  )
}

const SOLD = [["Mon", 42, 30], ["Tue", 58, 36], ["Wed", 51, 44], ["Thu", 73, 52], ["Fri", 96, 70], ["Sat", 108, 88]].map(([day, tarts, lemonade]) => ({ day, tarts, lemonade }))
const SHADES = { tarts: { label: "Tarts", color: PAINT.orange }, lemonade: { label: "Lemonade", color: PAINT.yellow } } satisfies ChartConfig
function Bars() {
  return (
    <ChartContainer config={SHADES} className="h-[240px] w-full [--mark-solid:1]">
      <BarChart data={SOLD} barGap={3}><CartesianGrid vertical={false} /><XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={10} /><Bar isAnimationActive={false} dataKey="tarts" fill="var(--color-tarts)" radius={6} /><Bar isAnimationActive={false} dataKey="lemonade" fill="var(--color-lemonade)" radius={6} /></BarChart>
    </ChartContainer>
  )
}

function Person() {
  return (
    <div className="flex flex-col items-center gap-2">
      <span className="text-sm font-medium underline underline-offset-4">Ana Moreau</span>
      <div data-slot="hover-card-content" className="bg-popover ring-foreground/10 w-64 overflow-hidden rounded-xl text-sm shadow-md ring-1">
        <Picture of="museum" className="h-16 w-full" />
        <div className="p-4 pt-0"><Avatar className="ring-popover -mt-6 mb-2 size-12 ring-4"><AvatarFallback className="text-lg font-bold text-white" style={{ background: PAINT.red }}>A</AvatarFallback></Avatar><p className="font-medium">Ana Moreau</p><p className="text-muted-foreground mt-0.5 text-xs">Paints tiles in Lisbon, mornings only.</p></div>
      </div>
    </div>
  )
}

function Seat() {
  return (
    <div className="bg-popover ring-foreground/10 relative mt-auto flex w-full items-center gap-3 rounded-2xl p-3.5 text-sm shadow-lg ring-1">
      <Dish of="fish" className="size-11 shrink-0" /><div className="flex-1"><p className="font-medium">Dinner moved to Saturday</p><p className="text-muted-foreground">All eight have been told.</p></div><Button variant="outline" size="sm">Undo</Button>
    </div>
  )
}

function Crumbs() {
  return <div className="text-muted-foreground flex items-center gap-2.5 text-sm"><Sign of="tram" className="size-6" />Lisbon<span>/</span><MoreHorizontalIcon className="size-4" /><span>/</span><Sign of="fish" className="size-6" /><span className="text-foreground font-medium">Fish market</span></div>
}

function Saved() {
  return (
    <div className="mt-auto grid w-full gap-2.5">
      {([["tram", "Tram tickets saved"], ["swim", "Swim added to Sunday"]] as const).map(([of, line]) => <div key={of} className="bg-popover ring-foreground/10 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm shadow-lg ring-1"><Sign of={of} className="size-7" /><span className="flex-1 font-medium">{line}</span><CheckIcon className="text-muted-foreground size-4" /></div>)}
    </div>
  )
}

function Side() {
  return (
    <div className="border-border flex h-[280px] w-full overflow-hidden rounded-2xl border">
      <div className="border-border flex w-[170px] shrink-0 flex-col gap-1 border-r p-2.5 text-[13px] font-medium">
        <p className="mb-2 flex items-center gap-2 px-1.5 pt-1 text-sm font-semibold"><Dish of="tart" className="size-6" />Lisbon</p>
        {([["tram", "Getting around"], ["fish", "Where to eat"], ["song", "Tonight"], ["swim", "By the sea"]] as const).map(([of, name], i) => <span key={of} className={cn("flex items-center gap-2.5 rounded-lg px-2 py-1.5", i === 3 ? "bg-foreground/8" : "text-muted-foreground")}><Sign of={of} className="size-5" />{name}</span>)}
        <span className="mt-auto flex items-center gap-2 px-1.5 pb-1">{face(1, "size-6 text-[11px]")}Rui</span>
      </div>
      <Picture of="ferry" className="m-2.5 h-auto min-w-0 flex-1 rounded-xl" />
    </div>
  )
}

const AllKeys = () => <Keys all />

export const SCENES: Record<string, React.ComponentType> = {
  "audio-player": Player, "ask-card": Ask, "animated-icons": AllKeys, "number-field": Table, "palette-picker": Wall, "toggle-group": Cone, slider: Outside,
  calendar: Month, "status-pill": Kitchen, "animated-number": Lemons, switch: Lights, "undo-button": Cake,
  avatar: Faces, card: Cards, carousel: Slides, "aspect-ratio": Ratios, item: Items, attachment: Files, progress: Upload, message: Talk, "message-scroller": Group,
  bubble: Bubbles, tabs: Days, resizable: Panes, checkbox: Packed, "radio-group": Flavour, empty: Nothing, chart: Bars, "hover-card": Person, toast: Seat, sonner: Saved, breadcrumb: Crumbs, sidebar: Side,
}
