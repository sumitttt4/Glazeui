"use client"

import { Switch as SwitchPrimitive } from "@base-ui/react/switch"
import { cn } from "cn"

/** The knob leans the way it would go under the pointer, and widens under the press. */
function Switch({
  className,
  size = "default",
  ...props
}: SwitchPrimitive.Root.Props & {
  size?: "sm" | "default"
}) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      className={cn(
        "peer group/switch relative inline-flex shrink-0 items-center rounded-full border border-transparent transition-[background-color,border-color,box-shadow] duration-200 outline-none group-has-[:focus-visible]/field-label:border-transparent group-has-[:focus-visible]/field-label:ring-0 after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-[size=default]:h-[18.4px] data-[size=default]:w-[32px] data-[size=sm]:h-[14px] data-[size=sm]:w-[24px] dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 data-checked:bg-primary data-unchecked:bg-input dark:data-unchecked:bg-input/80 data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none block rounded-full bg-background ring-0 transition-[translate,transform,width,background-color] duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] group-data-[size=default]/switch:h-4 group-data-[size=default]/switch:w-4 group-data-[size=sm]/switch:h-3 group-data-[size=sm]/switch:w-3 group-data-[size=default]/switch:group-active/switch:not-data-disabled:w-5 group-data-[size=sm]/switch:group-active/switch:not-data-disabled:w-[15px] group-data-[size=default]/switch:group-active/switch:data-checked:not-data-disabled:translate-x-[10px] group-data-[size=sm]/switch:group-active/switch:data-checked:not-data-disabled:translate-x-[7px] group-data-[size=default]/switch:data-checked:translate-x-[calc(100%-2px)] group-data-[size=sm]/switch:data-checked:translate-x-[calc(100%-2px)] dark:data-checked:bg-primary-foreground group-data-[size=default]/switch:data-unchecked:translate-x-0 group-data-[size=sm]/switch:data-unchecked:translate-x-0 dark:data-unchecked:bg-foreground data-checked:not-data-disabled:group-hover/switch:[transform:translateX(-2px)] data-unchecked:not-data-disabled:group-hover/switch:[transform:translateX(2px)] data-checked:not-data-disabled:[@media(hover:hover)]:in-[label:hover]:[transform:translateX(-2px)] data-unchecked:not-data-disabled:[@media(hover:hover)]:in-[label:hover]:[transform:translateX(2px)] group-active/switch:[transform:none]!"
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
