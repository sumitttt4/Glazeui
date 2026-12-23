import * as React from "react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { TextMorph } from "@/components/ui/text-morph"

const FILES = ["Floor plan", "Budget", "Guest list"]

export default function TextMorphCount() {
  const [picked, setPicked] = React.useState<string[]>([])
  const n = picked.length
  return (
    <div className="grid w-full max-w-64 gap-4">
      {FILES.map((file) => (
        <label key={file} className="flex items-center gap-3 text-sm">
          <Checkbox checked={picked.includes(file)} onCheckedChange={(on) => setPicked(on ? [...picked, file] : picked.filter((f) => f !== file))} />
          {file}
        </label>
      ))}
      <Button variant="outline" disabled={!n}>
        <TextMorph>{n === 0 ? "Share files" : n === 1 ? "Share 1 file" : `Share ${n} files`}</TextMorph>
      </Button>
    </div>
  )
}
