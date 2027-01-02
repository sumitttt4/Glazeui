import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * Drawn things for the site's own examples: a day and a dinner in Lisbon. Flat shapes in solid
 * colours, so the colour on a page is in the things and the page itself stays plain.
 */

export const PAINT = { red: "#d8412f", brick: "#b2402c", orange: "#f07a2b", yellow: "#ffc93c", green: "#0f8256", leaf: "#5fae5b", blue: "#2f68dc", navy: "#1d3f8f", pink: "#f59ab5", plum: "#a046ba", cream: "#f8efdc", ink: "#1b1b1d" }

/* ---- Three postcards ---------------------------------------------------------------------- */

const windows = (x: number, y: number, n: number, rows: number, fill: string, step = 9) =>
  Array.from({ length: n * rows }, (_, i) => <rect key={i} x={x + (i % n) * step} y={y + Math.floor(i / n) * 12} width="4.6" height="7" rx=".8" fill={fill} />)

function Tram() {
  return (
    <>
      <rect width="100" height="130" fill="#8fd0ee" />
      <circle cx="78" cy="22" r="9" fill="#fff3c9" />
      <path d="M-2 58h32v76H-2z" fill={PAINT.pink} /><path d="M-4 58 14 44l20 14Z" fill={PAINT.brick} />{windows(4, 65, 3, 2, "#fff")}
      <path d="M70 46h34v88H70z" fill="#fff6e3" /><path d="m66 46 20-15 20 15Z" fill={PAINT.brick} />{windows(76, 54, 3, 3, PAINT.navy)}
      <path d="M29 66h42v60H29z" fill={PAINT.green} />
      <path d="M-5 104h110v30H-5z" fill="#6c6a75" /><path d="M36 131 42 104M64 131 58 104" stroke="#cfcbd6" strokeWidth="1.6" />
      <path d="M50 24v14M44 38h12" stroke={PAINT.ink} strokeWidth="1.4" /><path d="M-2 18 102 27" stroke={PAINT.ink} strokeWidth=".8" />
      <rect x="28" y="40" width="44" height="68" rx="7" fill={PAINT.yellow} /><path d="M28 47a7 7 0 0 1 7-7h30a7 7 0 0 1 7 7v25H28Z" fill="#fffaf0" />
      <rect x="33" y="50" width="10.5" height="18" rx="2" fill={PAINT.navy} /><rect x="45" y="50" width="10" height="18" rx="2" fill={PAINT.navy} /><rect x="56.5" y="50" width="10.5" height="18" rx="2" fill={PAINT.navy} />
      <rect x="41" y="42" width="18" height="6" rx="1.5" fill={PAINT.ink} /><text x="50" y="46.9" textAnchor="middle" fontSize="5.5" fontWeight="800" fill={PAINT.yellow}>28</text>
      <circle cx="50" cy="84" r="5.5" fill="#fff" /><circle cx="50" cy="84" r="3" fill="#ffe9a8" /><path d="M28 96h44" stroke="#d99a12" strokeWidth="2" /><rect x="34" y="106" width="32" height="5" rx="2" fill={PAINT.ink} />
    </>
  )
}

function Glazed({ color = PAINT.blue, x = 0, y = 0, size = 50 }: { color?: string; x?: number; y?: number; size?: number }) {
  return (
    <svg x={x} y={y} width={size} height={size} viewBox="0 0 40 40">
      <TileFace color={color} />
    </svg>
  )
}

function Museum() {
  return <>{[0, 1, 2, 3, 4, 5].map((i) => <g key={i} transform={`translate(0 -10) rotate(${(i % 2 ? 90 : 0) + (i % 4 > 1 ? (i % 2 ? 90 : -90) : 0)} ${(i % 2) * 50 + 25} ${Math.floor(i / 2) * 50 + 25})`}><Glazed x={(i % 2) * 50 - 0.3} y={Math.floor(i / 2) * 50 - 0.3} size={50.6} /></g>)}</>
}

function Ferry() {
  return (
    <>
      <rect width="100" height="130" fill="#ffb35c" /><circle cx="50" cy="55" r="27" fill={PAINT.red} />
      <path d="M-2 62c10-6 16-3 24-7s12 2 20 1v20H-2z" fill={PAINT.plum} /><path d="M72 68c6-7 14-4 30-9v20H72z" fill={PAINT.plum} />
      <path d="M-2 74h104v58H-2z" fill={PAINT.navy} />
      <path d="M8 88c6-3 9 3 15 0M70 84c6-3 9 3 15 0M58 112c6-3 9 3 15 0M14 118c6-3 9 3 15 0M84 104c6-3 9 3 15 0" fill="none" stroke="#6fa2f0" strokeWidth="2" strokeLinecap="round" />
      <path d="M40 74h10V60H40z" fill={PAINT.ink} /><path d="M40 64h10" stroke="#fff" strokeWidth="2.5" />
      <rect x="28" y="72" width="44" height="12" rx="2" fill="#fff" />{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={32 + i * 7.6} y="75.5" width="5" height="5" rx="1" fill={PAINT.navy} />)}
      <path d="M16 84h68l-8 17H25Z" fill={PAINT.orange} /><path d="M19 90.5h62" stroke="#fff" strokeWidth="2" />
      <path d="M20 103c8-3 12 3 20 0s12 3 20 0 12 3 20 0" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
    </>
  )
}

const CARDS = { tram: Tram, museum: Museum, ferry: Ferry }

/** One of the scenes, filling whatever box it is given. */
export function Picture({ of, className, style }: { of: keyof typeof CARDS; className?: string; style?: React.CSSProperties }) {
  const Scene = CARDS[of]
  return <svg viewBox="0 0 100 130" preserveAspectRatio="xMidYMid slice" aria-hidden className={cn("block", className)} style={style}><Scene /></svg>
}

export function Postcard({ of, className }: { of: keyof typeof CARDS; className?: string }) {
  const Scene = CARDS[of]
  return (
    <span className={cn("block overflow-hidden rounded-[8px] bg-white p-[5px] shadow-[0_2px_8px_#00000038]", className)}>
      <svg viewBox="0 0 100 130" aria-hidden className="block w-full rounded-[4px]"><Scene /></svg>
    </span>
  )
}

/* ---- One wall tile: turned a quarter, it joins its neighbours another way ------------------- */

export function TileFace({ color }: { color: string }) {
  const deep = `color-mix(in oklab, ${color} 62%, #0d0d1a)`, pale = `color-mix(in oklab, ${color} 34%, #fff)`
  return (
    <>
      <rect width="40" height="40" fill="#fbf7ee" />
      <path d="M0 0h27A27 27 0 0 1 0 27Z" style={{ fill: color }} /><path d="M0 0h19A19 19 0 0 1 0 19Z" fill="#fbf7ee" /><path d="M0 0h12A12 12 0 0 1 0 12Z" style={{ fill: deep }} />
      <path d="M40 40V22a18 18 0 0 0-18 18Z" style={{ fill: pale }} /><path d="M40 40V31a9 9 0 0 0-9 9Z" style={{ fill: color }} />
      <path d="M22 22c6-5 11-5 14-4-1 4-5 7-14 4ZM22 22c-5 6-5 11-4 14 4-1 7-5 4-14Z" style={{ fill: deep }} />
    </>
  )
}

/* ---- Food, seen from above ------------------------------------------------------------------ */

const DISHES = [
  <g key="sardine"><path d="M-9-2.5C-4-6.5 4-6 8-1l4-3.5v7L8 1C4 5-4 4.5-9 1.5Z" fill="#7fa8c9" /><path d="M-9-.5C-3-1.5 3-1.5 8 0" stroke="#456f95" strokeWidth="1.2" fill="none" /><circle cx="-6.2" cy="-1.2" r=".9" fill={PAINT.ink} /><path d="M-2 5.5c2-1.5 5-1.5 7 0-2 1.8-5 1.8-7 0Z" fill={PAINT.yellow} /></g>,
  <g key="tomato"><circle r="7.5" fill={PAINT.red} /><path d="M0-5.5V5.5M-4.8-2.8 4.8 2.8M4.8-2.8-4.8 2.8" stroke="#ffb0a0" strokeWidth="1.3" strokeLinecap="round" /></g>,
  <g key="egg"><path d="M-8 1c-1-6 4-9 8-8s8 3 8 7-3 8-8 7.5S-7.5 5-8 1Z" fill="#fff" stroke="#e8dfca" /><circle cx=".5" r="3.6" fill={PAINT.yellow} /></g>,
  <g key="peas">{[[-4, -3], [1, -5], [5, -1], [-6, 2], [-1, 1], [3, 4], [-3, 6]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.7" fill={x % 2 ? PAINT.leaf : PAINT.green} />)}</g>,
  <g key="beet"><circle r="7.5" fill={PAINT.plum} /><circle r="4.6" fill="none" stroke="#dca0ea" strokeWidth="1.2" /><circle r="1.6" fill="#dca0ea" /></g>,
  <g key="prawn"><path d="M6-4A7 7 0 1 0 5 6" fill="none" stroke={PAINT.orange} strokeWidth="5" strokeLinecap="round" /><path d="M-6-3.5-2-2M-7 1h4M-4.5 5.5-2 2.5" stroke="#ffd0a8" strokeWidth="1.2" /><path d="m5 6 5-1-1 5Z" fill={PAINT.red} /></g>,
]

/** A plate with something on it. */
export function Plate({ i, r = 13 }: { i: number; r?: number }) {
  return <g><circle r={r} fill="#fff" /><circle r={r - 2.6} fill="none" stroke={[PAINT.blue, PAINT.green, PAINT.red, PAINT.yellow][i % 4]} strokeWidth="1" />{DISHES[i % DISHES.length]}</g>
}

export function Dish({ of, className }: { of: "soup" | "fish" | "tart"; className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden className={className}>
      {of === "soup" ? (
        <><circle cx="20" cy="20" r="19" fill={PAINT.blue} /><circle cx="20" cy="20" r="14.5" fill="#fff" /><circle cx="20" cy="20" r="12.5" fill="#4d9a4a" /><path d="M13 17c3-2 5 2 8 0M18 25c3-2 5 2 8 0" stroke="#bfe3a8" strokeWidth="1.8" strokeLinecap="round" fill="none" /><circle cx="25.5" cy="16" r="2.4" fill={PAINT.red} /><circle cx="14.5" cy="23.5" r="2.4" fill={PAINT.red} /></>
      ) : of === "fish" ? (
        <><circle cx="20" cy="20" r="19" fill={PAINT.ink} className="dark:fill-[#4a4a50]" /><circle cx="20" cy="20" r="16" fill={PAINT.orange} />{[10, 15, 20, 25, 30].map((x) => <path key={x} d={`M${x} 6v28`} stroke={PAINT.ink} strokeWidth="1.3" />)}<g transform="translate(19 15.5) scale(1.05)">{DISHES[0].props.children.slice(0, 3)}</g><g transform="translate(20 26) scale(1.05)">{DISHES[0].props.children.slice(0, 3)}</g></>
      ) : (
        <><path d="M20 1.5c3 0 4 2 6.7 2.6S32 4.5 33.8 7s1.5 4 3 6.3S39 17 38.5 20s-2.2 4-2.6 6.7-.4 4.8-2.9 6.7-4 1.2-6.3 2.6-3.7 2.5-6.7 2.5-4-1.8-6.7-2.5-4.7-.3-6.5-2.8-1.4-3.9-2.8-6.3S1.5 23 1.5 20s2.1-3.8 2.7-6.5.5-4.7 2.9-6.6 3.9-1.3 6.2-2.7S17 1.5 20 1.5Z" fill="#c98335" /><circle cx="20" cy="20" r="13.5" fill={PAINT.yellow} /><path d="M12.5 18c1-3 5-4 7-2.5s-1 4-3.5 4.5-4.2 0-3.5-2ZM22 24c1.5-2.5 5-2.5 6-1s-1 3.5-3 4-4-1-3-3ZM24 13.5c1.5-.8 3 .2 2.8 1.3S24.5 16 24 15.3s-.8-1.3 0-1.8Z" fill="#8a4a1c" /></>
      )}
    </svg>
  )
}

/* ---- Small pieces ----------------------------------------------------------------------------- */

export function Lemon({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return <svg viewBox="0 0 40 34" aria-hidden className={className} style={style}><path d="M3.5 17c1.8-.3 2.6-1.5 4-4C10.5 7.5 15 4.5 20.5 4.5S31 7.5 33 13c.8 2 1.8 3.2 3.5 4-1.7.8-2.7 2-3.5 4-2 5.5-7 8.5-12.5 8.5S10.5 26.5 7.5 21c-1.4-2.5-2.2-3.7-4-4Z" fill={PAINT.yellow} /><path d="M12 24.5c3 3 9 3.8 13 1.5" fill="none" stroke="#e0a313" strokeWidth="2" strokeLinecap="round" /><path d="M13 11.5c1.5-1.8 3.5-2.8 6-2.9" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" /></svg>
}

/** A record, half out of its sleeve; further out and turning while it plays. */
export function Record({ playing, className }: { playing: boolean; className?: string }) {
  return (
    <span aria-hidden className={cn("relative block aspect-square", className)}>
      <span className={cn("absolute inset-[3%] block transition-[translate] duration-500 ease-[cubic-bezier(.23,1,.32,1)] motion-reduce:transition-none", playing ? "translate-x-[62%]" : "translate-x-[34%]")}>
        <svg viewBox="0 0 100 100" className="size-full animate-[spin_1.8s_linear_infinite] motion-reduce:animate-none" style={{ animationPlayState: playing ? "running" : "paused" }}>
          <circle cx="50" cy="50" r="50" fill="#18181a" className="dark:fill-[#2b2b2f]" />{[44, 38, 32, 26].map((r) => <circle key={r} cx="50" cy="50" r={r} fill="none" stroke="#47474d" strokeWidth=".8" />)}
          <path d="M50 4a46 46 0 0 1 33 14L65 35A21 21 0 0 0 50 29Z" fill="#3a3a40" /><circle cx="50" cy="50" r="19" fill={PAINT.red} /><path d="M50 31a19 19 0 0 1 19 19H50Z" fill={PAINT.yellow} /><circle cx="50" cy="50" r="3" fill="#fff" />
        </svg>
      </span>
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full rounded-[6px] shadow-[2px_0_6px_#00000040]">
        <rect width="100" height="100" fill={PAINT.cream} />
        {[[88, PAINT.red], [72, PAINT.orange], [56, PAINT.yellow], [40, PAINT.green], [24, PAINT.navy]].map(([r, c]) => <circle key={c} cx="0" cy="100" r={r} fill={c as string} />)}
        <circle cx="80" cy="20" r="9" fill={PAINT.pink} />
      </svg>
    </span>
  )
}

/** Little signs for days on a calendar. */
export function Sign({ of, className }: { of: "song" | "fish" | "tram" | "swim"; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className}>
      <rect width="24" height="24" rx="7" fill={{ song: PAINT.red, fish: PAINT.blue, tram: PAINT.yellow, swim: PAINT.green }[of]} />
      {of === "song" ? <path d="M10 16.5V7.5l7-1.5v8.7M10 16.5a2.2 2.2 0 1 1-4.4 0 2.2 2.2 0 0 1 4.4 0Zm7-1.8a2.2 2.2 0 1 1-4.4 0 2.2 2.2 0 0 1 4.4 0Z" fill="#fff" stroke="#fff" strokeWidth="1.3" strokeLinejoin="round" />
        : of === "fish" ? <><path d="M4.5 12c3-4.8 8.5-4.8 11.5-.8L19.5 8v8L16 12.8c-3 4-8.5 4-11.5-.8Z" fill="#fff" /><circle cx="8.5" cy="11.2" r="1.1" fill={PAINT.blue} /></>
        : of === "tram" ? <><rect x="6" y="5" width="12" height="13" rx="2.5" fill={PAINT.ink} /><rect x="7.8" y="7.5" width="3.6" height="4.5" rx=".8" fill="#fff" /><rect x="12.6" y="7.5" width="3.6" height="4.5" rx=".8" fill="#fff" /><circle cx="12" cy="15" r="1.4" fill={PAINT.yellow} /></>
        : <path d="M4.5 10c2.5-2.2 5 2.2 7.5 0s5 2.2 7.5 0M4.5 15c2.5-2.2 5 2.2 7.5 0s5 2.2 7.5 0" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />}
    </svg>
  )
}
