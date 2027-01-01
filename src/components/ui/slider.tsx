import { Slider as SliderPrimitive } from "@base-ui/react/slider"
import { cn } from "cn"

/**
 * The track swells when you come near and the thumb when you take hold of it. With `showValue` the
 * number rides above the thumb while it moves; `format` takes Intl options.
 */
function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  showValue = false,
  "aria-label": label,
  ...props
}: SliderPrimitive.Root.Props & { showValue?: boolean }) {
  const given = value ?? defaultValue
  const _values = Array.isArray(given) ? given : typeof given === "number" ? [given] : [min, max]

  return (
    <SliderPrimitive.Root
      className={cn("data-horizontal:w-full data-vertical:h-full", className)}
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      thumbAlignment="edge"
      {...props}
    >
      <SliderPrimitive.Control className="group/slider relative flex w-full touch-none items-center select-none data-disabled:opacity-50 data-vertical:h-full data-vertical:min-h-40 data-vertical:w-auto data-vertical:flex-col">
        <SliderPrimitive.Track
          data-slot="slider-track"
          className="relative grow overflow-hidden rounded-full bg-foreground/15 transition-[height,width] duration-150 ease-out select-none group-hover/slider:data-horizontal:h-1.5 group-hover/slider:data-vertical:w-1.5 group-has-data-dragging/slider:data-horizontal:h-1.5 group-has-data-dragging/slider:data-vertical:w-1.5 data-horizontal:h-1 data-horizontal:w-full data-vertical:h-full data-vertical:w-1"
        >
          <SliderPrimitive.Indicator
            data-slot="slider-range"
            className="bg-primary select-none data-horizontal:h-full data-vertical:w-full"
          />
        </SliderPrimitive.Track>
        {Array.from({ length: _values.length }, (_, index) => (
          <SliderPrimitive.Thumb
            // The name belongs on what takes focus; with two thumbs, each says which it is.
            getAriaLabel={label ? () => (_values.length > 1 ? `${label}, ${index + 1} of ${_values.length}` : label) : undefined}
            data-slot="slider-thumb"
            key={index}
            className="group/thumb relative block size-3 shrink-0 rounded-full border border-ring bg-white ring-ring/50 transition-[color,box-shadow,scale] duration-150 ease-out select-none data-dragging:scale-125 after:absolute after:-inset-2 hover:ring-3 focus-visible:ring-3 focus-visible:outline-hidden active:ring-3 disabled:pointer-events-none disabled:opacity-50"
          >
            {showValue && (
              <SliderPrimitive.Value
                aria-hidden
                data-slot="slider-value"
                className="pointer-events-none absolute bottom-full left-1/2 mb-2 origin-bottom -translate-x-1/2 scale-90 rounded-md bg-foreground px-1.5 py-0.5 text-xs font-medium whitespace-nowrap text-background tabular-nums opacity-0 transition-[opacity,scale] duration-150 ease-out group-hover/thumb:scale-100 group-hover/thumb:opacity-100 group-has-focus-visible/thumb:scale-100 group-has-focus-visible/thumb:opacity-100 group-data-dragging/thumb:scale-80 group-data-dragging/thumb:opacity-100"
              >
                {(formatted) => formatted[index]}
              </SliderPrimitive.Value>
            )}
          </SliderPrimitive.Thumb>
        ))}
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  )
}

export { Slider }
