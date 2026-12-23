import * as React from "react"

import { Button } from "@/components/ui/button"
import { StatusPill, type PillStatus } from "@/components/ui/status-pill"

const STEPS = [
  { name: "Read the invoices", ends: ["done", "38 read"], takes: 1300 },
  { name: "Match them to orders", ends: ["attention", "2 don’t match"], takes: 1900 },
  { name: "Write the summary", ends: ["done", "Written"], takes: 1500 },
] satisfies { name: string; ends: [PillStatus, string]; takes: number }[]

export default function StatusPillRun() {
  const [at, setAt] = React.useState(0)
  React.useEffect(() => {
    if (at >= STEPS.length) return
    const timer = setTimeout(() => setAt(at + 1), STEPS[at].takes)
    return () => clearTimeout(timer)
  }, [at])
  return (
    <div className="grid w-full max-w-sm gap-5">
      <ul className="divide-y text-sm">
        {STEPS.map((step, i) => {
          const [status, text]: [PillStatus, string] = i < at ? step.ends : i === at ? ["working", "Working"] : ["waiting", "In line"]
          return (
            <li key={step.name} className="flex items-center justify-between gap-4 py-3">
              {step.name}
              <StatusPill status={status}>{text}</StatusPill>
            </li>
          )
        })}
      </ul>
      <Button variant="outline" size="sm" className="justify-self-start" disabled={at < STEPS.length} onClick={() => setAt(0)}>Run again</Button>
    </div>
  )
}
