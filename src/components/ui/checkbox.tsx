"use client"

import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox"
import { cn } from "cn"

/**
 * The tick is drawn, not shown. With `indeterminate` it is a dash: some, not all. Under the pointer an
 * empty box shows a faint tick, which is what a press would put there.
 */
function Checkbox({ className, ...props }: CheckboxPrimitive.Root.Props) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "group/checkbox peer relative flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-input transition-[color,background-color,border-color,box-shadow,scale] duration-150 outline-none active:not-disabled:scale-90 group-has-disabled/field:opacity-50 group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:not-data-checked:border-input after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 aria-invalid:aria-checked:border-primary dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground data-indeterminate:border-primary data-indeterminate:bg-primary data-indeterminate:text-primary-foreground group-has-[:focus-visible]/field-label:data-checked:border-primary dark:data-checked:bg-primary dark:data-indeterminate:bg-primary",
        className
      )}
      {...props}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
        className="absolute size-3.5 text-foreground opacity-0 transition-opacity duration-150 group-data-checked/checkbox:hidden group-data-disabled/checkbox:hidden group-data-indeterminate/checkbox:hidden group-hover/checkbox:opacity-35 [@media(hover:hover)]:in-[label:hover]:opacity-35"
      >
        <path d="M5 12.5l4.5 4.5L19 7.5" />
      </svg>
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="group/tick grid place-content-center text-current transition-opacity duration-100 data-ending-style:opacity-0"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-3.5">
          {["M5 12.5l4.5 4.5L19 7.5", "M6 12h12"].map((path, dash) => (
            <path
              key={path}
              d={path}
              pathLength={1}
              className={cn(
                "[stroke-dasharray:1_2] transition-[stroke-dashoffset] duration-200 ease-out group-data-starting-style/tick:[stroke-dashoffset:1.1]",
                dash ? "not-group-data-indeterminate/tick:hidden" : "group-data-indeterminate/tick:hidden"
              )}
            />
          ))}
        </svg>
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
