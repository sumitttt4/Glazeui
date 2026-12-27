import * as React from "react"

import { ArtifactPanel } from "@/components/ui/artifact-panel"
import { Button } from "@/components/ui/button"

const TEXT = "Packing list for the coast\n\nTo wear\nA light coat, because the wind picks up after four.\nShoes that can get wet.\nOne warm jumper for the evening.\n\nFor the beach\nTwo towels, one to lie on.\nWater, more than you think.\nA book you don’t mind getting sand in.\n\nFor the way\nTickets on your phone, and the phone charged.\nSomething to eat, as the station café closes at two.\nA bag for the wet things on the way back."

export default function ArtifactPanelWriting() {
  const [length, setLength] = React.useState(TEXT.length)
  const writing = length < TEXT.length
  React.useEffect(() => {
    if (!writing) return
    const timer = setTimeout(() => setLength((n) => n + 3), 24)
    return () => clearTimeout(timer)
  }, [length, writing])
  return (
    <div className="grid w-full max-w-md gap-3">
      <ArtifactPanel title="Packing list" versions={[{ id: "1", content: TEXT.slice(0, length), note: "Two days, by train" }]} writing={writing} className="h-64" />
      <Button variant="outline" size="sm" className="justify-self-start" disabled={writing} onClick={() => setLength(0)}>Write it again</Button>
    </div>
  )
}
