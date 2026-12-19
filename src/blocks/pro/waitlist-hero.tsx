import * as React from "react"
import { ArrowRight01Icon, CheckmarkCircle02Icon, Shield01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { LIGHT_STAGES, stageAccent } from "@/studies/light/stages"

type IconProps = { className?: string }
const icon = (svg: IconSvgElement) =>
  function Icon({ className }: IconProps) {
    return <HugeiconsIcon icon={svg} strokeWidth={1.8} className={cn("size-4", className)} aria-hidden />
  }
const ArrowIcon = icon(ArrowRight01Icon)
const CheckIcon = icon(CheckmarkCircle02Icon)
const ShieldIcon = icon(Shield01Icon)

/**
 * Waitlist hero: the top of a launch page, set over Diya, the one-flame study, with every surface
 * in Glaze glass. The headline and the field sit on the left; on the right the product makes its
 * own case: a real approval card that can be answered, which is the one thing the product does.
 *
 * `loading` is the request in flight, `error` a rejected address; a good address is confirmed in
 * place. The art is a still SVG; drop `still` for the flame to move.
 */

type BlockState = "ready" | "loading" | "error"

const DIYA = LIGHT_STAGES.find((s) => s.slug === "diya")!

function usePreviewState(): BlockState {
  const v = new URLSearchParams(window.location.search).get("state")
  return v === "loading" || v === "error" ? v : "ready"
}

export function WaitlistHero({ state = "ready" }: { state?: BlockState }) {
  const [email, setEmail] = React.useState(state === "error" ? "dana@northwind" : "")
  const [phase, setPhase] = React.useState<"idle" | "sending" | "done" | "bad">(state === "loading" ? "sending" : state === "error" ? "bad" : "idle")
  const [answer, setAnswer] = React.useState<"approved" | "denied" | null>(null)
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
    <div data-pro className="dark relative isolate min-h-svh overflow-hidden bg-[#0a0e28] text-foreground">
      <div aria-hidden className="absolute inset-0 -z-10 saturate-[.6]"><DIYA.Art still className="size-full" /></div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-[#0a0e28]/35" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,#0a0e28_10%,transparent_65%)]" />

      <div data-material="glass" style={stageAccent(DIYA)} className="mx-auto grid min-h-svh max-w-6xl items-center gap-12 px-6 py-20 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <main>
          <p className="text-[13px] font-medium text-(--primary)">Early access</p>
          <h1 className="mt-4 text-5xl font-semibold tracking-tight text-balance md:text-6xl">Agents that ask before they act.</h1>
          <p className="mt-5 max-w-md text-[16px] text-muted-foreground text-pretty">Give them the busywork. Anything that leaves your workspace waits for one tap from you.</p>

          {phase === "done" ? (
            <p role="status" className="glass-panel mt-9 inline-flex items-center gap-2 rounded-lg px-4 py-3 text-[14px]">
              <CheckIcon className="text-(--primary)" />You're in. We'll write to {email}.
            </p>
          ) : (
            <form onSubmit={submit} noValidate className="mt-9 max-w-md">
              <div className={cn("glass-panel flex items-center gap-2 rounded-lg p-1.5 pl-4", phase === "bad" && "ring-1 ring-destructive")}>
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
                <Button type="submit" disabled={phase === "sending"}>
                  {phase === "sending" ? <Spinner /> : <>Join<ArrowIcon data-icon="inline-end" /></>}
                </Button>
              </div>
              {phase === "bad" && <p id="hero-email-error" role="alert" className="mt-2 text-[13px] text-destructive">That address is missing its domain ending, like .com.</p>}
              <p className="mt-3 text-xs text-muted-foreground">Free during early access. 2,140 teams ahead of you.</p>
            </form>
          )}
        </main>

        <aside aria-label="What it looks like" className="glass-panel rounded-xl p-5 text-[13.5px] lg:translate-y-10">
          <p className="flex items-center gap-2 text-xs text-muted-foreground"><ShieldIcon className="size-3.5" />billing-bot is waiting for you</p>
          <p className="mt-2 text-[15px] font-medium">Refund $1,240 to Northwind?</p>
          <p className="mt-1 text-muted-foreground">Charged twice on Dec 1. The second charge has no invoice.</p>
          {answer ? (
            <p role="status" className="mt-4 flex items-center gap-2 text-[13px]">
              <CheckIcon className="size-3.5 text-(--primary)" />{answer === "approved" ? "Refunded. Northwind was emailed a receipt." : "Denied. The agent noted why and moved on."}
              <button type="button" className="ml-auto text-xs text-muted-foreground underline underline-offset-4" onClick={() => setAnswer(null)}>Undo</button>
            </p>
          ) : (
            <div className="mt-4 flex gap-2">
              <Button size="sm" onClick={() => setAnswer("approved")}>Approve</Button>
              <Button size="sm" variant="ghost" onClick={() => setAnswer("denied")}>Deny</Button>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}

export default function WaitlistHeroBlock() {
  return <WaitlistHero state={usePreviewState()} />
}
