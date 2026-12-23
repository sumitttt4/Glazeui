import * as React from "react"

import { InlineEdit } from "@/components/ui/inline-edit"

export default function InlineEditSaving() {
  const [name, setName] = React.useState("glazes")
  async function save(next: string) {
    await new Promise((done) => setTimeout(done, 900))
    if (next === "studio") throw new Error("There is already a folder called studio")
    setName(next)
  }
  return <InlineEdit label="Folder name" value={name} onSave={save} className="text-base font-medium" />
}
