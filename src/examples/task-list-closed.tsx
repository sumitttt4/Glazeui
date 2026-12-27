import { TaskList } from "@/components/ui/task-list"

export default function TaskListClosed() {
  return (
    <TaskList
      className="max-w-sm"
      defaultOpen={false}
      title="Kitchen order"
      tasks={[
        { id: "a", label: "Count what is left", status: "done" },
        { id: "b", label: "Compare three suppliers", status: "working" },
        { id: "c", label: "Place the order", status: "waiting" },
      ]}
    />
  )
}
