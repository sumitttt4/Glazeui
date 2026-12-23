import * as React from "react"

import { Button } from "@/components/ui/button"
import { StatusPill, type PillStatus } from "@/components/ui/status-pill"

const ENDINGS: [PillStatus, string][] = [["done", "Plan is safe"], ["attention", "Plan needs a look"], ["failed", "Plan can’t run"]]

export default function StatusPillDemo() {
  const [run, setRun] = React.useState(0)
  const [checking, setChecking] = React.useState(true)
  React.useEffect(() => {
    setChecking(true)
    const timer = setTimeout(() => setChecking(false), 1800)
    return () => clearTimeout(timer)
  }, [run])
  const [status, text] = checking ? (["working", "Checking plan"] as const) : ENDINGS[run % ENDINGS.length]
  return (
    <div className="flex flex-col items-center gap-6">
      <StatusPill status={status} className="text-[15px]">{text}</StatusPill>
      <Button variant="outline" size="sm" disabled={checking} onClick={() => setRun(run + 1)}>Check again</Button>
    </div>
  )
}
