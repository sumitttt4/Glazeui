import { ArrowUpIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

export default function ButtonRounded() {
  return (
    <div className="flex gap-2">
      <Button className="rounded-full">Get started</Button>
      <Button variant="outline" size="icon" aria-label="Send" className="rounded-full">
        <ArrowUpIcon />
      </Button>
    </div>
  )
}
