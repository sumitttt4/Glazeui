import * as React from "react"

import { Button } from "@/components/ui/button"
import { DirectionProvider } from "@/components/ui/direction"
import { Slider } from "@/components/ui/slider"

const words = {
  ltr: { title: "Volume", text: "The slider fills from the left.", button: "Switch to Arabic" },
  rtl: { title: "مستوى الصوت", text: "يمتلئ الشريط من اليمين.", button: "التبديل إلى الإنجليزية" },
}

export default function DirectionDemo() {
  const [direction, setDirection] = React.useState<"ltr" | "rtl">("rtl")
  const { title, text, button } = words[direction]
  return (
    <DirectionProvider direction={direction}>
      <div dir={direction} lang={direction === "rtl" ? "ar" : "en"} className="bg-card flex w-full max-w-xs flex-col gap-4 rounded-xl p-5">
        <div>
          <p className="text-sm font-medium">{title}</p>
          <p className="text-muted-foreground mt-1 text-sm">{text}</p>
        </div>
        <Slider key={direction} defaultValue={[35]} aria-label={title} />
        <Button variant="outline" className="self-start" onClick={() => setDirection(direction === "rtl" ? "ltr" : "rtl")}>{button}</Button>
      </div>
    </DirectionProvider>
  )
}
