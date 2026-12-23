import * as React from "react"

import { Button } from "@/components/ui/button"
import { TextMorph } from "@/components/ui/text-morph"

const LABELS = ["Continue", "Confirm", "Confirmed"]

export default function TextMorphDemo() {
  const [at, setAt] = React.useState(0)
  return (
    <Button size="lg" onClick={() => setAt((at + 1) % LABELS.length)}>
      <TextMorph>{LABELS[at]}</TextMorph>
    </Button>
  )
}
