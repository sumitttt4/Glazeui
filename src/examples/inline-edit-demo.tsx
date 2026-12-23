import * as React from "react"

import { InlineEdit } from "@/components/ui/inline-edit"

export default function InlineEditDemo() {
  const [name, setName] = React.useState("Kiln log, winter")
  const [note, setNote] = React.useState("")
  return (
    <div className="grid w-full max-w-sm gap-1">
      <InlineEdit label="Title" value={name} onSave={setName} validate={(text) => (text ? undefined : "A title can't be empty")} className="text-xl font-semibold tracking-tight" />
      <InlineEdit label="Note" value={note} onSave={setNote} placeholder="Add a note" className="text-sm" />
    </div>
  )
}
