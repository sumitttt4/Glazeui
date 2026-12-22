import { NumberField } from "@/components/ui/number-field"

const euros: Intl.NumberFormatOptions = { style: "currency", currency: "EUR", maximumFractionDigits: 0 }

export default function NumberFieldDemo() {
  return (
    <div className="grid w-full max-w-sm grid-cols-2 gap-4">
      <NumberField label="Guests" defaultValue={2} min={1} max={12} />
      <NumberField label="Budget" defaultValue={1200} min={0} step={50} largeStep={500} format={euros} />
      <NumberField className="col-span-2" label="Tip" defaultValue={0.15} min={0} max={1} step={0.01} largeStep={0.05} format={{ style: "percent" }} hint="Drag the word, hold a button, or type." />
    </div>
  )
}
