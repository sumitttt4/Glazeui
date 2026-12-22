"use client"

import * as React from "react"
import { cn } from "cn"

/**
 * A key. Give it `listen` and it goes down when that key does: `listen="Meta"`, `listen="k"` (the
 * names are those of KeyboardEvent.key).
 */
function Kbd({ className, listen, ...props }: React.ComponentProps<"kbd"> & { listen?: string }) {
  const [down, setDown] = React.useState(false)
  React.useEffect(() => {
    if (!listen) return
    const is = (event: KeyboardEvent) => event.key.toLowerCase() === listen.toLowerCase()
    const press = (event: KeyboardEvent) => is(event) && setDown(true)
    // A Mac never says that a letter came up while Command was held, so Command lets go of all.
    const lift = (event: KeyboardEvent) => (is(event) || event.key === "Meta") && setDown(false)
    const leave = () => setDown(false)
    window.addEventListener("keydown", press)
    window.addEventListener("keyup", lift)
    window.addEventListener("blur", leave)
    return () => {
      window.removeEventListener("keydown", press)
      window.removeEventListener("keyup", lift)
      window.removeEventListener("blur", leave)
    }
  }, [listen])
  return (
    <kbd
      data-slot="kbd"
      data-down={down || undefined}
      className={cn(
        "pointer-events-none inline-flex h-5 w-fit min-w-5 items-center justify-center gap-1 rounded-sm bg-muted px-1 font-sans text-xs font-medium text-muted-foreground transition-[translate,background-color,color] duration-100 select-none data-down:translate-y-px data-down:bg-foreground data-down:text-background in-data-[slot=tooltip-content]:bg-background/20 in-data-[slot=tooltip-content]:text-background dark:in-data-[slot=tooltip-content]:bg-background/10 [&_svg:not([class*='size-'])]:size-3",
        className
      )}
      {...props}
    />
  )
}

function KbdGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <kbd
      data-slot="kbd-group"
      className={cn("inline-flex items-center gap-1", className)}
      {...props}
    />
  )
}

export { Kbd, KbdGroup }
