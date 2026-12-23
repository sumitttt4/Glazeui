"use client"

import * as React from "react"

import { AnimatedNumber } from "@/components/ui/animated-number"
import { Button } from "@/components/ui/button"

export default function AnimatedNumberDemo() {
  const [guests, setGuests] = React.useState(48)
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="text-center">
        <p className="text-5xl font-medium tracking-[-0.04em] tabular-nums">
          <AnimatedNumber value={guests} />
        </p>
        <p className="text-muted-foreground mt-2 text-sm">guests tonight</p>
      </div>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={() => setGuests((n) => Math.max(0, n - 7))}>Remove 7</Button>
        <Button variant="outline" size="sm" onClick={() => setGuests((n) => n + 65)}>Add 65</Button>
      </div>
    </div>
  )
}
