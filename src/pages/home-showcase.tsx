import * as React from "react"

import { AudioWaveform, useSimulatedLevels } from "@/components/ui/audio-waveform"
import { ChatWindow, type ChatMessage } from "@/components/ui/chat-window"
import { StreamingText } from "@/components/ui/streaming-text"
import { VoiceOrb } from "@/components/ui/voice-orb"
import { demoRespond } from "@/lib/demo-ai"
import { Ask, Player, Postcards, Table } from "@/site/day"
import { later, Recover } from "@/site/later"
import { Tile } from "./home-tile"

/*
 * The best of the free components, right under the headline: a conversation in the middle, single
 * pieces around it. Every one works, and its name leads to its page.
 */

/** Whether an element is on the screen, so that what moves by itself rests while no one can see it. */
function useOnScreen<T extends Element>() {
  const ref = React.useRef<T>(null)
  const [on, setOn] = React.useState(false)
  React.useEffect(() => {
    const seen = new IntersectionObserver(([entry]) => setOn(entry.isIntersecting))
    if (ref.current) seen.observe(ref.current)
    return () => seen.disconnect()
  }, [])
  return [ref, on] as const
}

function Orb() {
  const [ref, on] = useOnScreen<HTMLDivElement>()
  const levels = useSimulatedLevels(on, 22)
  const level = levels.reduce((a, b) => a + b, 0) / levels.length
  return (
    <div ref={ref} className="flex w-full flex-col items-center">
      <div className="py-3"><VoiceOrb state="listening" level={level * 1.6} size={88} /></div>
      <AudioWaveform levels={levels} height={24} className="mt-3 w-full max-w-[150px]" />
      <div className="text-muted-foreground mt-3 min-h-[3em] max-w-[240px] text-center text-sm max-md:text-[13px]">
        <StreamingText text="Book a table for two at eight tonight, somewhere we can walk to." speed={14} className="leading-[1.5]" />
      </div>
    </div>
  )
}

/** Short enough to be read whole, from its first line, in a window the size of a phone. */
const TALK: ChatMessage[] = [
  { id: "1", role: "user", content: "One slow day in Lisbon?" },
  {
    id: "2",
    role: "assistant",
    content: "Tram 28 up to Graça for coffee, the tile museum before noon, and the ferry over the river for dinner. Sit on the left for the sunset.",
    extra: <Postcards />,
  },
  { id: "3", role: "user", content: "And if it rains?" },
  { id: "4", role: "assistant", content: "Stay in the tile museum. It has a café in the old kitchen, and the walls are the best part." },
]

const More = later(() => import("./home-more").then((m) => ({ default: m.More })))

/** The last three rows, fetched when they are a screen away. Until then their room is kept. */
function Below() {
  const ref = React.useRef<HTMLDivElement>(null)
  const [near, setNear] = React.useState(false)
  React.useEffect(() => {
    const seen = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: "900px" })
    if (ref.current) seen.observe(ref.current)
    return () => seen.disconnect()
  }, [])
  const room = <div ref={ref} aria-hidden className="col-span-full h-[1900px] md:h-[1500px] lg:h-[1180px]" />
  return near ? <Recover quiet><React.Suspense fallback={room}><More /></React.Suspense></Recover> : room
}

export function Showcase() {
  return (
    <div className="grid grid-flow-dense grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_minmax(0,1fr)] lg:grid-rows-[392px_392px]">
      <Tile slug="chat-window" name="Chat window" flush className="col-span-2 lg:col-span-1 lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <ChatWindow respond={demoRespond} initialMessages={TALK} title="A day in Lisbon" className="h-[730px] max-w-none md:h-[640px] lg:h-auto lg:min-h-0 lg:flex-1" />
      </Tile>
      <Tile slug="voice-orb" name="Voice orb" className="lg:col-start-1 lg:row-start-1"><Orb /></Tile>
      <Tile slug="number-field" name="Number field" className="lg:col-start-3 lg:row-start-1"><Table /></Tile>
      <Tile slug="audio-player" name="Audio player" className="max-md:col-span-2 lg:col-start-1 lg:row-start-2"><Player /></Tile>
      <Tile slug="ask-card" name="Ask card" className="max-md:col-span-2 lg:col-start-3 lg:row-start-2"><Ask /></Tile>
      <Below />
    </div>
  )
}
