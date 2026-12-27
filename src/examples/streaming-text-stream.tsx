import * as React from "react"

import { Button } from "@/components/ui/button"
import { ShimmerText, StreamingText } from "@/components/ui/streaming-text"

/** Stands in for a model: it sends a few words at a time, and not at an even pace. */
async function* answer() {
  for (const piece of ["The meeting ", "moved to ", "Thursday at ten. ", "Maya can't make it, ", "so Sam will ", "take the notes."]) {
    await new Promise((resolve) => setTimeout(resolve, 200 + Math.random() * 450))
    yield piece
  }
}

export default function StreamingTextStream() {
  const [text, setText] = React.useState("")
  const [status, setStatus] = React.useState<"idle" | "running" | "done">("idle")
  const mounted = React.useRef(true)
  React.useEffect(() => {
    mounted.current = true
    return () => void (mounted.current = false)
  }, [])

  async function ask() {
    setText("")
    setStatus("running")
    for await (const piece of answer()) {
      if (!mounted.current) return
      setText((all) => all + piece)
    }
    setStatus("done")
  }

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <div className="bg-card min-h-24 rounded-xl p-4 text-sm">
        {status === "idle" && <span className="text-muted-foreground">Ask, and each piece shows as it lands.</span>}
        {status === "running" && !text && <ShimmerText>Reading your calendar…</ShimmerText>}
        {text && <StreamingText text={text} speed={0} />}
      </div>
      <Button className="self-start" onClick={ask} disabled={status === "running"}>
        {status === "done" ? "Ask again" : "What changed this week?"}
      </Button>
    </div>
  )
}
