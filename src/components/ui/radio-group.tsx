import { Radio as RadioPrimitive } from "@base-ui/react/radio"
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group"
import { cn } from "cn"

function RadioGroup({ className, ...props }: RadioGroupPrimitive.Props) {
  return (
    <RadioGroupPrimitive
      data-slot="radio-group"
      className={cn("grid w-full gap-2", className)}
      {...props}
    />
  )
}

/** Under the pointer an empty one shows a faint dot: where the choice would go. */
function RadioGroupItem({ className, ...props }: RadioPrimitive.Root.Props) {
  return (
    <RadioPrimitive.Root
      data-slot="radio-group-item"
      className={cn(
        "group/radio-group-item peer relative flex aspect-square size-4 shrink-0 rounded-full border border-input outline-none group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:not-data-checked:border-input after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 aria-invalid:aria-checked:border-primary dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground group-has-[:focus-visible]/field-label:data-checked:border-primary dark:data-checked:bg-primary",
        className
      )}
      {...props}
    >
      <span aria-hidden className="absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 scale-50 rounded-full bg-foreground opacity-0 transition-[opacity,scale] duration-150 group-data-checked/radio-group-item:hidden group-data-disabled/radio-group-item:hidden group-hover/radio-group-item:scale-100 group-hover/radio-group-item:opacity-30 [@media(hover:hover)]:in-[label:hover]:scale-100 [@media(hover:hover)]:in-[label:hover]:opacity-30" />
      <RadioPrimitive.Indicator
        data-slot="radio-group-indicator"
        className="group/dot flex size-4 items-center justify-center transition-opacity duration-100 data-ending-style:opacity-0"
      >
        <span className="absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary-foreground transition-[scale] duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-data-starting-style/dot:scale-0 group-active/radio-group-item:scale-75" />
      </RadioPrimitive.Indicator>
    </RadioPrimitive.Root>
  )
}

export { RadioGroup, RadioGroupItem }
