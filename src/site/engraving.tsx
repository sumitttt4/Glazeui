import { memo, useId } from "react"
export const inks = [
  ["Diya", "#ffad69", "#a43816"],
  ["Genda", "#ffdb73", "#b45b10"],
  ["Mor", "#63e2cc", "#085a75"],
  ["Kolam", "#e4bcff", "#614096"],
  ["Bawdi", "#91ceff", "#244788"],
]
export const Engraving = memo(function Engraving({
  index = 0,
}: {
  index?: number
}) {
  const id = "plate" + useId().replace(/[^a-z0-9]/gi, "")
  const [, ink, deep] = inks[index]
  const sun = 194 + index * 8
  return (
    <svg
      className="engraving"
      viewBox="0 0 680 540"
      aria-hidden="true"
      fill="none"
    >
      <defs>
        <radialGradient id={id}>
          <stop stopColor={ink} />
          <stop offset=".4" stopColor={deep} stopOpacity=".9" />
          <stop offset="1" stopColor={deep} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + "s"} x2="0" y2="1">
          <stop stopColor="#fff7db" />
          <stop offset=".52" stopColor={ink} />
          <stop offset="1" stopColor={deep} />
        </linearGradient>
      </defs>
      <circle cx="361" cy={sun + 50} r="315" fill={"url(#" + id + ")"} />
      {Array.from({ length: 167 }, (_, i) => (
        <circle
          key={i}
          cx={52 + ((i * 197) % 596)}
          cy={27 + ((i * i * 31) % 330)}
          r={i % 9 === 1 ? 1 : 0.55}
          fill="#ffe8d5"
          opacity=".72"
        />
      ))}
      {[121, 150, 201, 211, 259].map((r, i) => (
        <circle
          key={r}
          cx="361"
          cy={sun}
          r={r}
          stroke={ink}
          strokeOpacity=".5"
          strokeWidth={i === 3 ? 5 : 0.65}
          strokeDasharray={i === 3 ? "1 5" : i === 1 ? "2 4" : undefined}
        />
      ))}
      <circle cx="361" cy={sun} r="99" fill={"url(#" + id + "s)"} />
      {Array.from({ length: 63 }, (_, i) => {
        const points = Array.from({ length: 86 }, (_, k) => {
          const x = k * 8,
            y =
              268 +
              i * 3.8 +
              Math.sin(k * 0.12 + i * 0.046 + index) * 39 +
              Math.sin(k * 0.21 - i * 0.05 + index) * 18 +
              Math.cos(k * 0.067 + i * 0.09) * 29
          return x + "," + y.toFixed(1)
        })
        return (
          <path
            key={i}
            d={"M" + points.join(" ") + "V610H0Z"}
            fill="#141114"
            stroke={ink}
            strokeWidth=".9"
            strokeOpacity={0.94 - i * 0.012}
          />
        )
      })}
    </svg>
  )
})
