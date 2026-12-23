import { StatusPill } from "@/components/ui/status-pill"

export default function StatusPillStates() {
  return (
    <div className="flex flex-wrap justify-center gap-2.5">
      <StatusPill status="waiting">In line</StatusPill>
      <StatusPill status="working">Reading files</StatusPill>
      <StatusPill status="done">Tests pass</StatusPill>
      <StatusPill status="attention">Needs your sign-off</StatusPill>
      <StatusPill status="failed">Build failed</StatusPill>
    </div>
  )
}
