import { DateRangePicker } from "@/components/ui/date-range-picker"

/** For a booking: no periods to look back over, and no days that have gone. */
export default function DateRangePickerStay() {
  return <DateRangePicker presets={[]} placeholder="Check in and out" disabledDays={{ before: new Date() }} className="w-64" />
}
