import { ArrowUpIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

export default function ButtonSquare() {
  return (
    <div data-corners="square" className="flex gap-2">
      <Button>Get started</Button>
      <Button variant="outline">Learn more</Button>
      <Button variant="outline" size="icon" aria-label="Send">
        <ArrowUpIcon />
      </Button>
    </div>
  )
}
