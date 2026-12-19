import * as React from "react"

import { cn } from "@/lib/utils"

const css = `
[data-slot=animated-number]{display:inline-flex;font-variant-numeric:tabular-nums;white-space:nowrap}
[data-slot=animated-number] [data-col]{display:inline-block;position:relative;-webkit-mask-image:linear-gradient(transparent,#000 22%,#000 78%,transparent);mask-image:linear-gradient(transparent,#000 22%,#000 78%,transparent)}
[data-slot=animated-number] [data-reel]{display:flex;flex-direction:column;transition:transform var(--an-duration,.6s) cubic-bezier(.22,1,.36,1)}
[data-slot=animated-number] [data-reel]>span{height:1lh;text-align:center}
[data-slot=animated-number] [data-enter]{animation:an-in var(--an-duration,.6s) cubic-bezier(.22,1,.36,1) both}
@keyframes an-in{from{opacity:0;transform:translateY(.35em)}}
@media (prefers-reduced-motion:reduce){[data-slot=animated-number] *{transition:none!important;animation:none!important}}
`

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"]

/**
 * A number that rolls to its new value, one digit reel each, like a counter. Pass a `value` and
 * Intl `format` options (or a `locale`); everything but the digits (currency signs, commas, the
 * decimal point) is shown as it is. Screen readers get the plain, formatted value.
 */
export function AnimatedNumber({
  value,
  format,
  locale = "en-US",
  duration = 600,
  className,
  style,
  ...props
}: Omit<React.ComponentProps<"span">, "children"> & {
  value: number
  format?: Intl.NumberFormatOptions
  locale?: string
  /** Milliseconds a roll takes. */
  duration?: number
}) {
  const text = React.useMemo(() => new Intl.NumberFormat(locale, format).format(value), [value, locale, format])
  // Key characters from the right, so the ones digit stays the ones digit when the number grows.
  const chars = [...text].reverse().map((c, i) => ({ c, key: i })).reverse()

  return (
    <span
      data-slot="animated-number"
      className={cn(className)}
      style={{ ...style, ["--an-duration" as string]: `${duration}ms` }}
      {...props}
    >
      <style>{css}</style>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="inline-flex">
        {chars.map(({ c, key }) =>
          /\d/.test(c) ? <Reel key={`d${key}`} digit={Number(c)} /> : <span key={`s${key}-${c}`} data-enter>{c}</span>
        )}
      </span>
    </span>
  )
}

function Reel({ digit }: { digit: number }) {
  // A new column fades in at its digit; later changes roll from wherever it was.
  return (
    <span data-col data-enter>
      {/* The widest digit holds the width, so the reel can't jitter. */}
      <span className="invisible">0</span>
      <span data-reel className="absolute inset-x-0 top-0" style={{ transform: `translateY(${-digit * 10}%)` }}>
        {DIGITS.map((d) => <span key={d}>{d}</span>)}
      </span>
    </span>
  )
}

export default AnimatedNumber
