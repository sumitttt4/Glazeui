"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/** Letters, or whole words where letters join up (Arabic, Hindi) or there are too many to follow. */
function unitsOf(text: string) {
  if (text.length > 80 || /[\u0600-\u08ff\u0900-\u0dff]/.test(text)) return text.split(/(\s)/).filter(Boolean)
  return typeof Intl !== "undefined" && "Segmenter" in Intl ? Array.from(new Intl.Segmenter().segment(text), (s) => s.segment) : Array.from(text)
}

/** Where each word starts and ends. */
function wordsOf(units: string[]) {
  const words: { from: number; to: number; text: string }[] = []
  units.forEach((unit, i) => {
    if (!unit.trim()) return
    const last = words.at(-1)
    if (last?.to === i) (last.to = i + 1), (last.text += unit.toLowerCase())
    else words.push({ from: i, to: i + 1, text: unit.toLowerCase() })
  })
  return words
}

/**
 * For each new unit, the old one it carries on from, or -1. The same word is the same word wherever it
 * went. Other words share only how they start ("Con" in Continue and Confirm) or how they end: letters
 * matched anywhere else would fly about without meaning anything.
 */
function carriedOver(from: string[], to: string[]) {
  const out = to.map(() => -1)
  const old = wordsOf(from)
  const free = new Set(old)
  const pair = (i: number, j: number) => void (from[i] === to[j] && (out[j] = i))
  const rest = wordsOf(to).filter((word) => {
    const twin = [...free].find((w) => w.text === word.text)
    if (!twin) return true
    free.delete(twin)
    for (let k = 0; k < word.to - word.from; k++) pair(twin.from + k, word.from + k)
    return false
  })
  for (const word of rest) {
    let best: { w: (typeof old)[number]; start: number; end: number } | undefined
    for (const w of free) {
      const most = Math.min(w.to - w.from, word.to - word.from)
      let start = 0
      while (start < most && from[w.from + start] === to[word.from + start]) start++
      let end = 0
      while (end < most - start && from[w.to - 1 - end] === to[word.to - 1 - end]) end++
      if (start < 2) start = 0
      if (end < 3) end = 0
      if (start + end > (best ? best.start + best.end : 0)) best = { w, start, end }
    }
    if (!best) continue
    free.delete(best.w)
    for (let k = 0; k < best.start; k++) pair(best.w.from + k, word.from + k)
    for (let k = 1; k <= best.end; k++) pair(best.w.to - k, word.to - k)
  }
  return out
}

type Letter = { el: HTMLSpanElement; x: number; y: number; o: number }
const GLIDE = "cubic-bezier(.22,1,.36,1)"

/**
 * Text that turns into the next text: what both share slides to its new place, the rest fades, and the
 * width follows. Change the children and it happens. At rest it is one ordinary piece of text, so it can
 * be selected, wraps, keeps its kerning and is read out as it is. Interrupt it and it goes on from there.
 */
function TextMorph({
  children,
  duration = 420,
  className,
  ...props
}: Omit<React.ComponentProps<"span">, "children"> & {
  children: string | number
  /** Milliseconds the longest move takes. */
  duration?: number
}) {
  const text = String(children)
  const box = React.useRef<HTMLSpanElement>(null)
  const words = React.useRef<HTMLSpanElement>(null)
  const shown = React.useRef(text)
  // While it moves: the layer of loose letters, and the ones that belong to the text it is turning into.
  const loose = React.useRef<{ layer: HTMLSpanElement; letters: (Letter | null)[]; width?: Animation } | null>(null)

  React.useLayoutEffect(() => {
    const was = shown.current
    shown.current = text
    if (was === text) return
    const root = box.current!
    const plain = words.current!
    const node = plain.firstChild as Text | null
    const settle = () => {
      loose.current?.width?.cancel()
      loose.current?.layer.remove()
      loose.current = null
      plain.style.opacity = root.style.whiteSpace = ""
    }
    if (!was || !text || !node || !root.offsetWidth || matchMedia("(prefers-reduced-motion: reduce)").matches) return settle()

    // Everything is measured from the box, and undone for anything around it that is scaled.
    const wide = () => parseFloat(getComputedStyle(root).width)
    const scale = root.getBoundingClientRect().width / wide() || 1
    const at = (r: DOMRect) => {
      const b = root.getBoundingClientRect()
      return { x: (r.left - b.left) / scale, y: (r.top - b.top) / scale }
    }
    const range = document.createRange()
    const places = (units: string[]) => {
      let i = 0
      return units.map((unit) => {
        range.setStart(node, i)
        range.setEnd(node, (i += unit.length))
        return at(range.getBoundingClientRect())
      })
    }
    const from = unitsOf(was)
    const to = unitsOf(text)
    const letter = (unit: string, p: { x: number; y: number }, o: number): Letter => {
      const el = document.createElement("span")
      el.textContent = unit
      el.style.cssText = "position:absolute;left:0;top:0;white-space:pre;will-change:transform,opacity"
      loose.current!.layer.append(el)
      return { el, ...p, o }
    }

    let before: number
    if (loose.current) {
      // Caught in the middle: go on from where each letter is now.
      before = wide()
      for (const l of loose.current.letters) {
        if (!l) continue
        range.selectNodeContents(l.el)
        Object.assign(l, at(range.getBoundingClientRect()), { o: +getComputedStyle(l.el).opacity })
      }
      loose.current.width?.cancel()
    } else {
      // The old text, put back for as long as it takes to measure it.
      node.data = was
      before = wide()
      const p = places(from)
      node.data = text
      const layer = document.createElement("span")
      layer.setAttribute("aria-hidden", "true")
      layer.style.cssText = "position:absolute;inset:0;pointer-events:none;user-select:none"
      root.append(layer)
      loose.current = { layer, letters: [] }
      loose.current.letters = from.map((unit, i) => (unit.trim() ? letter(unit, p[i], 1) : null))
    }
    root.style.whiteSpace = ""
    const after = wide()
    const target = places(to)
    const old = loose.current.letters
    const match = carriedOver(from, to)

    // A letter's own box starts above its ink: the difference is the same for all of them.
    const some = letter("x", { x: 0, y: 0 }, 1)
    range.selectNodeContents(some.el)
    const lift = at(range.getBoundingClientRect()).y - at(some.el.getBoundingClientRect()).y
    some.el.remove()
    const put = (x: number, y: number) => `translate(${x}px,${y - lift}px)`

    // What comes and goes rides along with the nearest letter that stays: all the way within the same
    // word, so it moves as one, and only a little from further off.
    const em = parseFloat(getComputedStyle(root).fontSize)
    const joined = (units: string[], a: number, b: number) => units.slice(Math.min(a, b), Math.max(a, b)).every((unit) => unit.trim())
    const near = (i: number, side: "old" | "new") => {
      let best = -1
      let gap = Infinity
      match.forEach((o, n) => {
        if (o < 0 || !old[o]) return
        const d = Math.abs((side === "new" ? n : o) - i)
        if (d < gap) (gap = d), (best = n)
      })
      if (best < 0) return { x: 0, y: side === "new" ? em * 0.35 : em * -0.35 }
      const o = old[match[best]]!
      const most = (side === "new" ? joined(to, i, best) : joined(from, i, match[best])) ? Infinity : em * 0.5
      const cap = (v: number) => Math.max(-most, Math.min(most, v))
      const way = side === "new" ? 1 : -1
      return { x: cap(o.x - target[best].x) * way, y: cap(o.y - target[best].y) * way }
    }

    const moves: Animation[] = []
    // Everything moves on one clock, so what belongs together stays together; only the fades differ.
    const move = (l: Letter, from: string, to: string, fade: KeyframeAnimationOptions, o: number) => {
      l.el.getAnimations().forEach((x) => x.cancel())
      moves.push(l.el.animate({ transform: [from, to] }, { duration, easing: GLIDE, fill: "both" }))
      const go = l.el.animate({ opacity: [l.o, o] }, { fill: "both", ...fade })
      moves.push(go)
      return go
    }
    const kept = new Set(match)
    old.forEach((l, i) => {
      if (!l || kept.has(i)) return
      const ride = near(i, "old")
      move(l, put(l.x, l.y), put(l.x + ride.x, l.y + ride.y), { duration: duration * 0.25 }, 0).finished.then(() => l.el.remove(), () => {})
    })
    loose.current.letters = to.map((unit, i) => {
      if (!unit.trim()) return null
      const end = put(target[i].x, target[i].y)
      const same = old[match[i]]
      if (same) {
        move(same, put(same.x, same.y), end, { duration: duration * 0.25 }, 1)
        return same
      }
      const ride = near(i, "new")
      const fresh = letter(unit, target[i], 0)
      move(fresh, put(target[i].x + ride.x, target[i].y + ride.y), end, { duration: duration * 0.45, delay: duration * 0.18, easing: "ease-out" }, 1)
      return fresh
    })
    const line = [...old, ...target.filter((_, i) => to[i].trim())].flatMap((p) => p?.y ?? [])
    if (Math.max(...line) - Math.min(...line) < em * 0.5) {
      root.style.whiteSpace = "nowrap"
      loose.current.width = root.animate([{ width: `${before}px` }, { width: `${after}px` }], { duration, easing: GLIDE })
    } else loose.current.width = undefined
    plain.style.opacity = "0"

    const mine = loose.current.letters
    Promise.all(moves.map((m) => m.finished)).then(() => loose.current?.letters === mine && settle(), () => {})
  }, [text, duration])

  return (
    <span ref={box} data-slot="text-morph" className={cn("relative inline-block max-w-full", className)} {...props}>
      <span ref={words}>{text}</span>
    </span>
  )
}

export { TextMorph }
