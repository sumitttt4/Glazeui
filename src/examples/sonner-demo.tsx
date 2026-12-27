import { toast } from "sonner"

import { Button } from "@/components/ui/button"

const send = () => new Promise((resolve) => setTimeout(resolve, 1600))

export default function SonnerDemo() {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Button variant="outline" onClick={() => toast.success("Changes saved")}>Success</Button>
      <Button variant="outline" onClick={() => toast.error("Could not save", { description: "Check your connection and try again." })}>Error</Button>
      <Button variant="outline" onClick={() => toast.promise(send, { loading: "Sending invite…", success: "Invite sent", error: "Could not send it" })}>Something slow</Button>
      <Button variant="outline" onClick={() => toast("Message archived", { action: { label: "Undo", onClick: () => toast("Message is back") } })}>With undo</Button>
    </div>
  )
}
