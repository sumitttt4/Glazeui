"use client"

import * as React from "react"
import { NumberField as Primitive } from "@base-ui/react/number-field"
import { MinusIcon, MoveHorizontalIcon, PlusIcon } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * A number you can type, step or drag. Hold a button and it keeps going; drag the label sideways to
 * sweep through values. Arrow keys step by `step`, with Shift by `largeStep` and with Alt by
 * `smallStep`. `format` takes Intl options, so the field can read "€1,200" or "15%".
 */
function NumberField({
  label,
  hint,
  className,
  id,
  ...props
}: Omit<React.ComponentProps<typeof Primitive.Root>, "className"> & { label?: React.ReactNode; hint?: React.ReactNode; className?: string }) {
  const own = React.useId()
  const field = id ?? own
  const button =
    "grid h-full w-9 shrink-0 cursor-pointer place-items-center text-muted-foreground transition-colors outline-none select-none hover:bg-foreground/6 hover:text-foreground active:bg-foreground/10 data-disabled:pointer-events-none data-disabled:opacity-40 [&_svg]:size-3.5"
  return (
    <Primitive.Root id={field} data-slot="number-field" className={cn("group/number flex w-full flex-col gap-2", className)} {...props}>
      {label && (
        <Primitive.ScrubArea className="w-fit cursor-ew-resize touch-none select-none">
          <label htmlFor={field} className="flex cursor-ew-resize items-center gap-1.5 text-sm font-medium">
            {label}
            <MoveHorizontalIcon aria-hidden className="size-3 text-muted-foreground opacity-0 transition-opacity group-hover/number:opacity-100 group-data-scrubbing/number:opacity-100 [@media(hover:none)]:opacity-100" />
          </label>
          <Primitive.ScrubAreaCursor className="text-foreground drop-shadow-[0_0_1px_var(--background)]">
            <MoveHorizontalIcon className="size-5" />
          </Primitive.ScrubAreaCursor>
        </Primitive.ScrubArea>
      )}
      <Primitive.Group
        data-slot="input-group"
        className="flex h-9 w-full items-center overflow-hidden rounded-md border border-input bg-transparent transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 data-disabled:opacity-50 dark:bg-input/30"
      >
        <Primitive.Decrement aria-label="Decrease" className={button}>
          <MinusIcon />
        </Primitive.Decrement>
        <Primitive.Input className="h-full w-full min-w-0 bg-transparent text-center text-base tabular-nums outline-none md:text-sm" />
        <Primitive.Increment aria-label="Increase" className={button}>
          <PlusIcon />
        </Primitive.Increment>
      </Primitive.Group>
      {hint && <p className="text-[13px] text-muted-foreground">{hint}</p>}
    </Primitive.Root>
  )
}

export { NumberField }
