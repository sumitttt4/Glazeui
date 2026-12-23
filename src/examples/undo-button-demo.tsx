import * as React from "react"
import { ArchiveIcon } from "lucide-react"

import { UndoButton } from "@/components/ui/undo-button"

export default function UndoButtonDemo() {
  const [kept, setKept] = React.useState(true)
  return (
    <div className="flex w-full max-w-sm items-center justify-between gap-4">
      <div className={`min-w-0 transition-opacity duration-200 ${kept ? "" : "opacity-40"}`}>
        <p className="truncate text-sm font-medium">Glaze tests, November</p>
        <p className="text-[13px] text-muted-foreground">{kept ? "14 photos" : "Archived"}</p>
      </div>
      <UndoButton variant="outline" done="Archived" onAct={() => setKept(false)} onUndo={() => setKept(true)} onCommit={() => window.setTimeout(() => setKept(true), 1600)}>
        <ArchiveIcon />
        Archive
      </UndoButton>
    </div>
  )
}
