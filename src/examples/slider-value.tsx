import { Slider } from "@/components/ui/slider"

export function SliderValue() {
  return (
    <Slider
      aria-label="Amount"
      showValue
      defaultValue={[40]}
      format={{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }}
      className="mx-auto w-full max-w-xs"
    />
  )
}
