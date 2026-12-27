import { ArtifactPanel } from "@/components/ui/artifact-panel"

const BEFORE = `export function price(nights: number) {
  const night = 120
  return nights * night
}
`
const AFTER = `export function price(nights: number, guests = 2) {
  const night = 120
  const extra = Math.max(0, guests - 2) * 25
  return nights * (night + extra)
}
`

export default function ArtifactPanelCode() {
  return (
    <ArtifactPanel
      kind="code"
      title="price.ts"
      versions={[
        { id: "1", content: BEFORE, note: "One price for everyone" },
        { id: "2", content: AFTER, note: "More for a third guest" },
      ]}
      className="h-72 max-w-lg"
    />
  )
}
