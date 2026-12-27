import { TaskList } from "@/components/ui/task-list"

export default function TaskListStates() {
  return (
    <TaskList
      className="max-w-sm"
      title="Move the shop’s photos"
      tasks={[
        { id: "a", label: "Copy the photos", status: "done", note: "1,204" },
        { id: "b", label: "Make smaller ones for phones", status: "skipped", note: "Already small" },
        { id: "c", label: "Update the product pages", status: "failed", note: "No access" },
        { id: "d", label: "Check every page has its photo", status: "working" },
        { id: "e", label: "Remove the old copies", status: "waiting" },
      ]}
    />
  )
}
