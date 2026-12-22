"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"

export function ButtonLoading() {
  const [loading, setLoading] = React.useState(false)

  React.useEffect(() => {
    if (!loading) return
    const timer = setTimeout(() => setLoading(false), 1600)
    return () => clearTimeout(timer)
  }, [loading])

  return (
    <Button loading={loading} onClick={() => setLoading(true)}>
      Save changes
    </Button>
  )
}
