import * as React from "react"

import { Button } from "@/components/ui/button"
import { Citations, CitedText, SourceList, type Source } from "@/components/ui/citations"

const ANSWER = "The 28 tram starts at Martim Moniz [1]. Go before nine in the morning: after that the queue can take an hour [2]. A day ticket covers it, along with the metro and the lifts [1, 3]."

const sources: Source[] = [
  { title: "Route 28E, stops and times", url: "https://tram-times.example/28", site: "Tram Times" },
  { title: "Riding the 28 without the crowd", url: "https://slow-lisbon.example/tram-28", site: "Slow Lisbon", quote: "The first trams of the day are the quiet ones." },
  { title: "Tickets and passes", url: "https://city-pass.example/lisbon", site: "City Pass" },
]

export default function CitationsStream() {
  const [length, setLength] = React.useState(ANSWER.length)
  const streaming = length < ANSWER.length
  React.useEffect(() => {
    if (!streaming) return
    const timer = setTimeout(() => setLength((n) => n + 2), 28)
    return () => clearTimeout(timer)
  }, [length, streaming])
  return (
    <Citations sources={sources} className="w-full max-w-md">
      <p className="min-h-28 text-[15px] leading-7">
        <CitedText streaming={streaming}>{ANSWER.slice(0, length)}</CitedText>
      </p>
      <div className={streaming ? "invisible" : "duration-300 animate-in fade-in-0"}><SourceList /></div>
      <Button variant="outline" size="sm" className="justify-self-start" disabled={streaming} onClick={() => setLength(0)}>Write it again</Button>
    </Citations>
  )
}
