import * as React from "react"

import { Button } from "@/components/ui/button"
import { TaskList, type Task } from "@/components/ui/task-list"

/** Each step says what changes: a task's new state, or a task that turned out to be needed. */
const START: Task[] = [
  { id: "read", label: "Read last month’s bookings", status: "waiting" },
  { id: "find", label: "Find the ones booked twice", status: "waiting" },
  { id: "write", label: "Write to the guests", status: "waiting" },
]
const STEPS: [number, (tasks: Task[]) => Task[]][] = [
  [500, (t) => set(t, "read", { status: "working" })],
  [1300, (t) => set(set(t, "read", { status: "done", note: "214 read" }), "find", { status: "working" })],
  [1500, (t) => set(t, "find", { note: "3 so far" })],
  [900, (t) => [...set(t, "find", { status: "done", note: "4 found" }).slice(0, 2), { id: "rooms", label: "Look for free rooms", status: "working" }, t[2]]],
  [1700, (t) => set(set(t, "rooms", { status: "done", note: "4 free" }), "write", { status: "working" })],
  [1500, (t) => set(t, "write", { status: "done", note: "4 sent" })],
]
const set = (tasks: Task[], id: string, change: Partial<Task>) => tasks.map((task) => (task.id === id ? { ...task, ...change } : task))

export default function TaskListDemo() {
  const [run, setRun] = React.useState({ at: 0, tasks: START, key: 0 })
  React.useEffect(() => {
    const step = STEPS[run.at]
    if (!step) return
    const timer = setTimeout(() => setRun((now) => ({ ...now, at: now.at + 1, tasks: step[1](now.tasks) })), step[0])
    return () => clearTimeout(timer)
  }, [run.at, run.key])
  return (
    <div className="grid min-h-64 w-full max-w-sm content-start gap-3">
      <TaskList key={run.key} title="Double bookings" tasks={run.tasks} />
      <Button variant="outline" size="sm" className="justify-self-start" disabled={run.at < STEPS.length} onClick={() => setRun({ at: 0, tasks: START, key: run.key + 1 })}>Run again</Button>
    </div>
  )
}
