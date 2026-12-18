import * as React from "react"
import { ArrowRight01Icon, CheckmarkCircle02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

type IconProps = { className?: string }
const icon = (svg: IconSvgElement) =>
  function Icon({ className }: IconProps) {
    return <HugeiconsIcon icon={svg} strokeWidth={1.8} className={cn("size-4", className)} aria-hidden />
  }
const ArrowIcon = icon(ArrowRight01Icon)
const CheckIcon = icon(CheckmarkCircle02Icon)

/**
 * Waitlist hero: the top of a launch page. A rating, a headline set in serif, one field to join and
 * three short promises under it. Behind it a soft sky of the brand's tones and a ring of small app
 * tiles, blurred more the further they sit from the centre, so the field stays the sharpest thing
 * on the page.
 *
 * `loading` is the request in flight, `error` a rejected address; a good address shows the
 * confirmation in place. Swap the tiles for your integrations' marks.
 */

type BlockState = "ready" | "loading" | "error"
type Tone = "iris" | "fern" | "clay" | "sun" | "ocean"

const TILES: { x: number; y: number; tone: Tone; blur: number; size: number; rot: number }[] = [
  { x: 9, y: 22, tone: "iris", blur: 0, size: 56, rot: -8 },
  { x: 4, y: 56, tone: "sun", blur: 1, size: 64, rot: 6 },
  { x: 17, y: 78, tone: "ocean", blur: 3, size: 44, rot: -4 },
  { x: 22, y: 8, tone: "fern", blur: 2, size: 40, rot: 10 },
  { x: 86, y: 18, tone: "clay", blur: 0, size: 52, rot: 8 },
  { x: 93, y: 48, tone: "iris", blur: 1, size: 62, rot: -6 },
  { x: 80, y: 76, tone: "fern", blur: 3, size: 46, rot: 5 },
  { x: 74, y: 6, tone: "ocean", blur: 2, size: 38, rot: -10 },
]

function usePreviewState(): BlockState {
  const v = new URLSearchParams(window.location.search).get("state")
  return v === "loading" || v === "error" ? v : "ready"
}

export function WaitlistHero({ state = "ready" }: { state?: BlockState }) {
  const [email, setEmail] = React.useState(state === "error" ? "dana@northwind" : "")
  const [phase, setPhase] = React.useState<"idle" | "sending" | "done" | "bad">(state === "loading" ? "sending" : state === "error" ? "bad" : "idle")
  React.useEffect(() => {
    setEmail(state === "error" ? "dana@northwind" : "")
    setPhase(state === "loading" ? "sending" : state === "error" ? "bad" : "idle")
  }, [state])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setPhase("bad")
    setPhase("sending")
    window.setTimeout(() => setPhase("done"), 900)
  }

  return (
    <div className="relative min-h-svh overflow-hidden bg-background">
      <div aria-hidden className="absolute inset-0">
        <div data-tone="ocean" className="absolute inset-x-0 top-0 h-[70%] bg-[linear-gradient(180deg,color-mix(in_oklab,var(--tone-edge)_55%,var(--tone-soft)),var(--tone-soft)_55%,transparent)]" />
        <div data-tone="iris" className="absolute -top-24 left-[12%] size-[420px] rounded-full bg-(--tone-soft) opacity-80 blur-3xl" />
        <div data-tone="clay" className="absolute top-10 right-[8%] size-[360px] rounded-full bg-(--tone-soft) opacity-70 blur-3xl" />
        {TILES.map((t, i) => (
          <span
            key={i}
            data-tone={t.tone}
            className="absolute hidden rounded-2xl border border-white/40 bg-[linear-gradient(150deg,var(--tone-edge),var(--tone-solid))] shadow-lg md:block"
            style={{ left: `${t.x}%`, top: `${t.y}%`, width: t.size, height: t.size, filter: t.blur ? `blur(${t.blur}px)` : undefined, transform: `rotate(${t.rot}deg)`, opacity: 1 - t.blur * 0.12 }}
          >
            <span className="absolute inset-[28%] rounded-md bg-white/70" />
          </span>
        ))}
      </div>

      <main className="relative mx-auto flex min-h-svh max-w-2xl flex-col items-center justify-center px-4 py-20 text-center">
        <p className="flex items-center gap-2 rounded-full border border-border/70 bg-background/70 px-3 py-1 text-xs backdrop-blur">
          <span data-tone="sun" className="text-(--tone-solid)" aria-hidden>★★★★★</span>Rated 4.8 by 2,000 early teams
        </p>
        <h1 className="mt-6 font-serif text-5xl leading-[1.05] tracking-tight text-balance md:text-6xl">Agents that ask before they act.</h1>
        <p className="mt-5 max-w-md text-[16px] text-muted-foreground text-pretty">Give them the busywork. Approve anything that leaves your workspace with one tap.</p>

        {phase === "done" ? (
          <div role="status" data-tone="fern" className="cw-tone-soft mt-9 flex items-center gap-2 rounded-full border px-5 py-3 text-[14px] font-medium">
            <CheckIcon />You're on the list. We'll write to {email}.
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="mt-9 w-full max-w-md">
            <div className={cn("flex items-center gap-2 rounded-full border bg-background p-1.5 pl-5 shadow-lg shadow-black/5 transition-colors", phase === "bad" ? "border-destructive" : "border-border")}>
              <label htmlFor="hero-email" className="sr-only">Work email</label>
              <input
                id="hero-email"
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); if (phase === "bad") setPhase("idle") }}
                placeholder="you@company.com"
                aria-invalid={phase === "bad" || undefined}
                aria-describedby={phase === "bad" ? "hero-email-error" : undefined}
                className="h-9 min-w-0 flex-1 bg-transparent text-[14.5px] outline-none placeholder:text-muted-foreground"
              />
              <Button type="submit" className="rounded-full bg-foreground px-4 text-background hover:bg-foreground/85" disabled={phase === "sending"}>
                {phase === "sending" ? <Spinner /> : <>Join<ArrowIcon data-icon="inline-end" /></>}
              </Button>
            </div>
            {phase === "bad" && <p id="hero-email-error" role="alert" className="mt-2 text-[13px] text-destructive">That address is missing its domain ending, like .com.</p>}
          </form>
        )}

        <ul className="mt-6 flex flex-wrap justify-center gap-2 text-[13px]">
          {["Free while in beta", "No card", "Leave any time"].map((t) => (
            <li key={t} className="flex items-center gap-1.5 rounded-full border border-border/70 bg-background/70 px-3 py-1 backdrop-blur">
              <span data-tone="fern" className="text-(--tone-solid)"><CheckIcon className="size-3.5" /></span>{t}
            </li>
          ))}
        </ul>
      </main>
    </div>
  )
}

export default function WaitlistHeroBlock() {
  return <WaitlistHero state={usePreviewState()} />
}
