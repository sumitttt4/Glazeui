import * as React from "react"

import { DateRangePicker } from "@/components/ui/date-range-picker"

export default function DateRangePickerDemo() {
  const [range, setRange] = React.useState(() => {
    const today = new Date()
    return { from: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6), to: today }
  })
  return <DateRangePicker value={range} onValueChange={setRange} className="w-64" />
}
