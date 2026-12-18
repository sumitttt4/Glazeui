"use client"
import { useState } from "react"

export function LightInstruments() {
  const [position, move] = useState(42)
  const [density, set] = useState(7)
  const [spread, expand] = useState(false)
  return (
    <div className="grid gap-4 text-stone-100 sm:grid-cols-3 [&>div]:grid [&>div]:gap-4 [&>div]:rounded-3xl [&>div]:border [&>div]:border-white/10 [&>div]:bg-[#191718] [&>div]:p-5 [&>div]:shadow-[inset_1px_1px_0_#ffffff20] [&_input]:w-full [&_input]:accent-orange-200">
      <div>
        <label>
          Diya · Reflection
          <span
            className="my-5 block h-24 rounded-full border border-white/20"
            style={{
              background:
                "linear-gradient(112deg,#321d18," +
                "#f8c081 " +
                position +
                "%,#6e3525 " +
                (position + 12) +
                "%,#22191a)",
            }}
          />
          <input
            aria-label="Reflection position"
            type="range"
            max={88}
            value={position}
            onChange={(e) => move(+e.target.value)}
          />
        </label>
      </div>
      <div>
        <label>
          Kolam · Interference
          <svg aria-hidden className="my-5 h-24 w-full" viewBox="0 0 200 100">
            {Array.from({ length: 20 }, (_, i) => (
              <path
                key={i}
                d={
                  "M0 " +
                  i * 5 +
                  " Q100 " +
                  (50 + Math.sin(i / density) * 90) +
                  " 200 " +
                  (100 - i * 5)
                }
                fill="none"
                stroke="#efc68a"
                strokeWidth=".75"
              />
            ))}
          </svg>
          <input
            type="range"
            min={1}
            max={18}
            value={density}
            onChange={(e) => set(+e.target.value)}
          />
        </label>
      </div>
      <div>
        <button
          aria-pressed={spread}
          onClick={() => expand(!spread)}
          className="text-left"
        >
          Bawdi · {spread ? "Collapse" : "Expand"}
          <span className="relative my-6 block h-24">
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className="absolute inset-x-5 top-3 h-16 rounded-xl border border-orange-100/30 bg-orange-200/10 backdrop-blur-sm motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-[cubic-bezier(.17,1.4,.32,1)]"
                style={{
                  transform:
                    "translateY(" +
                    (i - 1.5) * (spread ? 17 : 5) +
                    "px) scale(" +
                    (1 - i * 0.09) +
                    ")",
                }}
              />
            ))}
          </span>
        </button>
      </div>
    </div>
  )
}
