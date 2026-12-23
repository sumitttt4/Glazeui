import { UndoButton } from "@/components/ui/undo-button"

export default function UndoButtonDelete() {
  return (
    <UndoButton variant="destructive" done="Deleted" seconds={10}>
      Delete account
    </UndoButton>
  )
}
