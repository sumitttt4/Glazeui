"use client"

import * as React from "react"
import type { DateRange } from "react-day-picker"
import { CalendarIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

type RangePreset = { label: string; range: () => { from: Date; to: Date } }

const day = (offset = 0, from = new Date()) => new Date(from.getFullYear(), from.getMonth(), from.getDate() + offset)

/** The periods people look back over. Pass your own as `presets`. */
const lookBack: RangePreset[] = [
  { label: "Today", range: () => ({ from: day(), to: day() }) },
  { label: "Last 7 days", range: () => ({ from: day(-6), to: day() }) },
  { label: "Last 30 days", range: () => ({ from: day(-29), to: day() }) },
  { label: "This month", range: () => ({ from: new Date(day().getFullYear(), day().getMonth(), 1), to: day() }) },
  { label: "Last month", range: () => ({ from: new Date(day().getFullYear(), day().getMonth() - 1, 1), to: new Date(day().getFullYear(), day().getMonth(), 0) }) },
  { label: "This year", range: () => ({ from: new Date(day().getFullYear(), 0, 1), to: day() }) },
]

const sameDay = (a?: Date, b?: Date) => !!a && !!b && a.toDateString() === b.toDateString()
// Days are counted at noon in UTC, so a clock change in between can't make one disappear.
const count = (from: Date, to: Date) =>
  Math.round((Date.UTC(to.getFullYear(), to.getMonth(), to.getDate()) - Date.UTC(from.getFullYear(), from.getMonth(), from.getDate())) / 86_400_000) + 1

/** One unbroken band from the first day to the last, in the accent colour. */
const rangeLook = {
  range_start: "rounded-l-(--cell-radius) bg-linear-to-r from-transparent from-50% to-primary/15 to-50%",
  range_middle: "rounded-none bg-primary/15",
  range_end: "rounded-r-(--cell-radius) bg-linear-to-l from-transparent from-50% to-primary/15 to-50%",
}

/**
 * Two dates in one field. The common periods are one click; the calendar is there for the rest. The
 * first click on the calendar starts a new range and the second ends it, in either order, and nothing
 * outside changes until both are chosen.
 */
function DateRangePicker({
  value,
  defaultValue,
  onValueChange,
  presets = lookBack,
  months = 2,
  placeholder = "Choose dates",
  locale = "en-US",
  disabledDays,
  className,
}: {
  value?: { from: Date; to: Date }
  defaultValue?: { from: Date; to: Date }
  onValueChange?: (range: { from: Date; to: Date }) => void
  presets?: RangePreset[]
  /** Months side by side. Phones show one. */
  months?: number
  placeholder?: string
  locale?: string
  /** Days that can't be chosen, as react-day-picker's `disabled`. */
  disabledDays?: React.ComponentProps<typeof Calendar>["disabled"]
  className?: string
}) {
  const [own, setOwn] = React.useState(defaultValue)
  const range = value ?? own
  const [open, setOpen] = React.useState(false)
  // The first of the two days, while the second is still to come.
  const [start, setStart] = React.useState<Date>()
  const [over, setOver] = React.useState<Date>()
  // A period under the pointer is shown on the calendar before it is chosen.
  const [peek, setPeek] = React.useState<{ from: Date; to: Date }>()
  const [month, setMonth] = React.useState<Date>()
  const [fit, setFit] = React.useState(months)

  const format = React.useMemo(() => new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric" }), [locale])
  const current = presets.find((preset) => {
    const { from, to } = preset.range()
    return range && sameDay(from, range.from) && sameDay(to, range.to)
  })

  const ordered = (a: Date, b: Date) => (a <= b ? { from: a, to: b } : { from: b, to: a })
  const shown: DateRange | undefined = start ? ordered(start, over ?? start) : (peek ?? range)

  function commit(next: { from: Date; to: Date }) {
    if (value === undefined) setOwn(next)
    onValueChange?.(next)
    setStart(undefined)
    setOver(undefined)
    setPeek(undefined)
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        setStart(undefined)
        setOver(undefined)
        setPeek(undefined)
        if (!next) return
        // One month on a phone, and the end of the range in the last one shown.
        const room = window.matchMedia("(min-width: 768px)").matches ? months : 1
        const last = range?.to ?? new Date()
        setFit(room)
        setMonth(new Date(last.getFullYear(), last.getMonth() - (room - 1), 1))
      }}
    >
      <PopoverTrigger render={<Button variant="outline" className={cn("justify-start gap-2 font-normal", !range && "text-muted-foreground", className)} />}>
        <CalendarIcon aria-hidden className="size-4 text-muted-foreground" />
        <span className="truncate tabular-nums">{range ? (current?.label ?? format.formatRange(range.from, range.to)) : placeholder}</span>
      </PopoverTrigger>
      <PopoverContent align="start" className="flex w-auto max-w-[calc(100vw-1rem)] flex-col gap-0 overflow-hidden p-0 sm:flex-row">
        {presets.length > 0 && (
          <div role="group" aria-label="Periods" className="flex shrink-0 gap-1 overflow-x-auto border-b p-2 [scrollbar-width:none] sm:w-36 sm:flex-col sm:border-r sm:border-b-0">
            {presets.map((preset) => (
              <button
                key={preset.label}
                type="button"
                aria-pressed={current === preset && !start}
                onPointerEnter={(event) => event.pointerType === "mouse" && setPeek(preset.range())}
                onPointerLeave={() => setPeek(undefined)}
                onFocus={() => setPeek(preset.range())}
                onBlur={() => setPeek(undefined)}
                onClick={() => {
                  commit(preset.range())
                  setOpen(false)
                }}
                className="h-8 shrink-0 cursor-pointer rounded-md px-2.5 text-left text-sm whitespace-nowrap text-muted-foreground transition-colors outline-none hover:bg-foreground/6 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset aria-pressed:bg-foreground/8 aria-pressed:font-medium aria-pressed:text-foreground"
              >
                {preset.label}
              </button>
            ))}
          </div>
        )}
        <div>
          <Calendar
            mode="range"
            numberOfMonths={fit}
            month={month}
            onMonthChange={setMonth}
            selected={shown}
            // Without this the calendar would keep a selection of its own and ignore `selected`.
            onSelect={() => {}}
            disabled={disabledDays}
            showOutsideDays={false}
            onDayClick={(date, modifiers) => {
              if (modifiers.disabled) return
              if (start) commit(ordered(start, date))
              else setStart(date)
            }}
            onDayMouseEnter={(date) => start && setOver(date)}
            onDayFocus={(date) => start && setOver(date)}
            className="mx-auto p-3 [&_[data-range-middle=true]]:border-0! [&_[data-range-middle=true]]:bg-transparent! [&_[data-range-middle=true]]:shadow-none!"
            classNames={rangeLook}
          />
          <p aria-live="polite" className="flex justify-between gap-4 border-t px-4 py-2.5 text-[13px] text-muted-foreground tabular-nums">
            {shown?.from && shown.to ? (
              <>
                <span>{start ? "Now pick the other day" : format.formatRange(shown.from, shown.to)}</span>
                <span className="text-foreground">{count(shown.from, shown.to)} {count(shown.from, shown.to) === 1 ? "day" : "days"}</span>
              </>
            ) : (
              <span>Pick the first day</span>
            )}
          </p>
        </div>
      </PopoverContent>
    </Popover>
  )
}

export { DateRangePicker }
export type { RangePreset }
