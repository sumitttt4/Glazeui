import * as React from "react"

import { TurnStatus } from "@/components/ui/turn-status"

export default function TurnStatusError() {
  const [turn, setTurn] = React.useState(() => ({ since: Date.now() - 8000, failed: true }))
  React.useEffect(() => {
    if (turn.failed) return
    const timer = setTimeout(() => setTurn((now) => ({ ...now, failed: true })), 5000)
    return () => clearTimeout(timer)
  }, [turn])
  return (
    <TurnStatus
      activity="running"
      label="Running python rerun.py"
      since={turn.since}
      error={turn.failed ? "Lost the connection" : undefined}
      onRetry={() => setTurn({ since: Date.now(), failed: false })}
      className="w-full max-w-md"
    />
  )
}
