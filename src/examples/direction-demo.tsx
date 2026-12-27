import * as React from "react"

import { Button } from "@/components/ui/button"
import { DirectionProvider } from "@/components/ui/direction"
import { Slider } from "@/components/ui/slider"

const words = {
  ltr: { text: "Fills from the left", button: "Read from right to left" },
  rtl: { text: "Fills from the right", button: "Read from left to right" },
}

export default function DirectionDemo() {
  const [direction, setDirection] = React.useState<"ltr" | "rtl">("rtl")
  const { text, button } = words[direction]
  return (
    <DirectionProvider direction={direction}>
      <div dir={direction} className="bg-card flex w-full max-w-xs flex-col gap-4 rounded-xl p-5">
        <div>
          <p className="text-sm font-medium">Volume</p>
          <p className="text-muted-foreground mt-1 text-sm">{text}</p>
        </div>
        <Slider key={direction} defaultValue={[35]} aria-label="Volume" />
        <Button variant="outline" className="self-start" onClick={() => setDirection(direction === "rtl" ? "ltr" : "rtl")}>{button}</Button>
      </div>
    </DirectionProvider>
  )
}
