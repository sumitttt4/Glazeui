import * as React from "react"

import { AnimatedNumber } from "@/components/ui/animated-number"
import { Button } from "@/components/ui/button"

const months = [
  { name: "October", sales: 1280.5, returning: 0.382, views: 48200 },
  { name: "November", sales: 2415, returning: 0.417, views: 96400 },
  { name: "December", sales: 10362.75, returning: 0.455, views: 1210000 },
]

export default function AnimatedNumberFormat() {
  const [at, setAt] = React.useState(0)
  const month = months[at]
  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-6">
      <dl className="grid w-full gap-5 text-center sm:grid-cols-3">
        <div>
          <dt className="text-muted-foreground text-sm">Sales</dt>
          <dd className="mt-1 text-2xl font-medium"><AnimatedNumber value={month.sales} format={{ style: "currency", currency: "USD" }} /></dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-sm">Came back</dt>
          <dd className="mt-1 text-2xl font-medium"><AnimatedNumber value={month.returning} format={{ style: "percent", maximumFractionDigits: 1 }} /></dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-sm">Views</dt>
          <dd className="mt-1 text-2xl font-medium"><AnimatedNumber value={month.views} format={{ notation: "compact", maximumFractionDigits: 1 }} /></dd>
        </div>
      </dl>
      <div className="flex flex-wrap justify-center gap-2">
        {months.map((m, i) => (
          <Button key={m.name} size="sm" variant={i === at ? "default" : "outline"} aria-pressed={i === at} onClick={() => setAt(i)}>{m.name}</Button>
        ))}
      </div>
    </div>
  )
}
