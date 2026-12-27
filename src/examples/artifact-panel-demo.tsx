import * as React from "react"

import { ArtifactPanel, type ArtifactVersion } from "@/components/ui/artifact-panel"

const FIRST: ArtifactVersion[] = [
  { id: "v1", note: "First draft", content: "Dear Maya,\n\nWe are writing to inform you that the restaurant will be closed for repairs from Monday. Your booking for Tuesday can unfortunately not go ahead.\n\nPlease contact us to choose another day.\n\nThe Harbour Kitchen" },
  { id: "v2", note: "Warmer, and to the point", content: "Hi Maya,\n\nWe have a leak in the kitchen, so we are closed from Monday. That means your booking for Tuesday can’t go ahead, and we are sorry.\n\nPlease contact us to choose another day.\n\nThe Harbour Kitchen" },
  { id: "v3", note: "Offers two days", content: "Hi Maya,\n\nWe have a leak in the kitchen, so we are closed from Monday. That means your booking for Tuesday can’t go ahead, and we are sorry.\n\nWould Friday or Saturday at eight work? Dessert is on us.\n\nThe Harbour Kitchen" },
]

export default function ArtifactPanelDemo() {
  const [versions, setVersions] = React.useState(FIRST)
  return (
    <ArtifactPanel
      title="Email to Maya"
      versions={versions}
      onRestore={(old) => setVersions((all) => [...all, { ...old, id: `v${all.length + 1}`, note: `Brought back: ${old.note}` }])}
      className="h-96 max-w-md"
    />
  )
}
