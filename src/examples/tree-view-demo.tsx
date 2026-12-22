import { TreeView, type TreeItem } from "@/components/ui/tree-view"

const files: TreeItem[] = [
  {
    id: "app",
    name: "app",
    children: [
      {
        id: "booking",
        name: "booking",
        children: [
          { id: "calendar", name: "calendar.tsx", hint: "+42" },
          { id: "guests", name: "guests.tsx" },
          { id: "price", name: "price.ts", hint: "+6" },
        ],
      },
      { id: "layout", name: "layout.tsx" },
      { id: "page", name: "page.tsx" },
    ],
  },
  { id: "emails", name: "emails", children: [{ id: "receipt", name: "receipt.tsx" }, { id: "reminder", name: "reminder.tsx" }] },
  { id: "public", name: "public", children: [{ id: "logo", name: "logo.svg" }] },
  { id: "package", name: "package.json" },
  { id: "readme", name: "README.md" },
]

export default function TreeViewDemo() {
  return (
    <div className="w-full max-w-xs rounded-xl border bg-card p-2">
      <TreeView items={files} defaultOpen={["app", "booking"]} defaultValue="calendar" />
    </div>
  )
}
