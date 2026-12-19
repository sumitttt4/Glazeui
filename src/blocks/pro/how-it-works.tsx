import * as React from "react"
import { Mail01Icon, Shield01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { StatusCallout } from "@/components/ui/status-callout"
import { StepList, type Step } from "@/components/ui/tool-steps"
import { LIGHT_STAGES, stageAccent } from "@/studies/light/stages"

type IconProps = { className?: string }
const icon = (svg: IconSvgElement) =>
  function Icon({ className }: IconProps) {
    return <HugeiconsIcon icon={svg} strokeWidth={1.6} className={cn("size-4", className)} aria-hidden />
  }
const MailIcon = icon(Mail01Icon)
const ShieldIcon = icon(Shield01Icon)

/**
 * How it works: the steps down the left, one window on the right that shows the step you are on.
 * The window is Glaze glass over Bawdi, the stepwell study: daylight going down, a step at a time
 * (Mor on a dark page).
 * Steps move on their own every few seconds and stop the moment someone picks one.
 *
 * `loading` holds the layout while the page streams in. Copy is at the top of the file; the
 * window's four screens are built from Glaze components.
 */

type BlockState = "ready" | "loading"

const STEPS = [
  { title: "Say what you need", body: "One sentence, or forward the email that started it. No workflow to draw." },
  { title: "It works the problem", body: "It reads your tickets, docs and tools, and shows every call it makes." },
  { title: "You approve what leaves", body: "Emails, refunds, pull requests: anything outside the workspace waits for you." },
  { title: "It sees it through", body: "It sends, follows up and tells you when someone answers." },
]

const PLAN: Step[] = [
  { id: "a", label: "Searched tickets from 14:00 to 15:00", status: "done", output: "18 accounts opened a ticket" },
  { id: "b", label: "Looked up plan and seats for each", status: "done" },
  { id: "c", label: "Drafting the email", status: "running" },
]

const BAWDI = LIGHT_STAGES.find((s) => s.slug === "bawdi")!
const MOR = LIGHT_STAGES.find((s) => s.slug === "mor")!

/** Bawdi is a daylight study; under a dark page the stage changes to Mor, which is lit for the dark. */
function useDarkPage() {
  const [dark, setDark] = React.useState(() => document.documentElement.classList.contains("dark"))
  React.useEffect(() => {
    const el = document.documentElement
    const watch = new MutationObserver(() => setDark(el.classList.contains("dark")))
    watch.observe(el, { attributes: true, attributeFilter: ["class"] })
    return () => watch.disconnect()
  }, [])
  return dark
}

function usePreviewState(): BlockState {
  return new URLSearchParams(window.location.search).get("state") === "loading" ? "loading" : "ready"
}

export function HowItWorks({ state = "ready" }: { state?: BlockState }) {
  const [step, setStep] = React.useState(0)
  const [held, setHeld] = React.useState(false)
  const stage = useDarkPage() ? MOR : BAWDI

  React.useEffect(() => {
    if (held || state !== "ready" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const t = window.setInterval(() => setStep((s) => (s + 1) % STEPS.length), 4200)
    return () => window.clearInterval(t)
  }, [held, state])

  return (
    <div data-pro className="min-h-svh bg-background px-4 py-16 md:px-8">
      <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-balance md:text-4xl">How it works</h1>
          <p className="mt-3 max-w-sm text-[15px] text-muted-foreground">Four steps, and only one of them needs you.</p>

          <ol className="mt-10 space-y-1">
            {STEPS.map((s, i) => (
              <li key={s.title}>
                <button
                  type="button"
                  aria-current={i === step ? "step" : undefined}
                  onClick={() => { setStep(i); setHeld(true) }}
                  className="group flex w-full gap-4 rounded-lg py-3 pr-3 text-left"
                >
                  <span className="relative mt-1 w-0.5 shrink-0 self-stretch overflow-hidden rounded-full bg-border">
                    {i === step && (
                      <span
                        key={`${step}-${held}`}
                        className="absolute inset-x-0 top-0 rounded-full bg-foreground"
                        style={{ height: held || state !== "ready" ? "100%" : undefined, animation: held || state !== "ready" ? undefined : "hiw-fill 4.2s linear forwards" }}
                      />
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className={cn("block text-[15px] font-medium transition-colors", i === step ? "text-foreground" : "text-muted-foreground group-hover:text-foreground")}>{s.title}</span>
                    <span className={cn("grid transition-[grid-template-rows,opacity] duration-300", i === step ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
                      <span className="overflow-hidden"><span className="block pt-1.5 text-[13.5px] leading-relaxed text-muted-foreground">{s.body}</span></span>
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>

        <div className={cn("relative isolate aspect-[5/4] overflow-hidden rounded-[24px]", stage.dark && "dark")}>
          <div aria-hidden className="absolute inset-0 -z-10 saturate-[.5]"><stage.Art still className="size-full" /></div>
          <div aria-hidden className="absolute inset-0 -z-10 bg-background/45" />
          <div data-material="glass" style={stageAccent(stage)} className="flex size-full items-center justify-center p-6 md:p-10">
            <div className="glass-panel w-full max-w-md rounded-xl p-4 text-[13px] text-foreground shadow-2xl">
              {state === "loading" ? (
                <div aria-busy="true" className="space-y-3"><Skeleton className="h-3 w-24" /><Skeleton className="h-16 w-full" /><Skeleton className="h-8 w-32" /></div>
              ) : (
                <div key={step} className="animate-in fade-in slide-in-from-bottom-1 duration-300">{[<Ask key={0} />, <Work key={1} />, <Approve key={2} />, <Through key={3} />][step]}</div>
              )}
            </div>
          </div>
        </div>
      </div>
      <style>{`@keyframes hiw-fill { from { height: 0 } to { height: 100% } }`}</style>
    </div>
  )
}

function Ask() {
  return (
    <div className="space-y-3">
      <p className="text-xs text-muted-foreground">New task</p>
      <div className="rounded-lg border border-border bg-background/60 p-3 leading-relaxed">Find everyone hit by Tuesday's outage and send them an apology with a week of credit.</div>
      <div className="flex justify-end"><Button size="sm">Start</Button></div>
    </div>
  )
}

function Work() {
  return (
    <div className="space-y-3">
      <p className="text-xs text-muted-foreground">Working · 3 steps</p>
      <StepList steps={PLAN} />
    </div>
  )
}

function Approve() {
  return (
    <div className="space-y-3">
      <p className="flex items-center gap-2 text-xs text-muted-foreground"><ShieldIcon className="size-3.5" />Waiting for you</p>
      <p className="font-medium">Send “About Tuesday's outage” to 18 customers?</p>
      <p className="flex items-center gap-2 rounded-lg border border-border bg-background/60 px-3 py-2 text-muted-foreground"><MailIcon className="size-3.5 shrink-0" /><span className="truncate">Hi Dana, checkout was down for 41 minutes on Tuesday…</span></p>
      <div className="flex gap-2"><Button size="sm">Approve</Button><Button size="sm" variant="ghost">Edit first</Button></div>
    </div>
  )
}

function Through() {
  return (
    <div className="space-y-3">
      <StatusCallout status="success" title="Sent to 18 customers">3 have replied. The agent will follow up Thursday with anyone who hasn't opened it.</StatusCallout>
      <p className="rounded-lg border border-border bg-background/60 px-3 py-2"><span className="font-medium">Dana, Northwind</span><span className="text-muted-foreground"> · “Thanks for the heads up, credit appreciated.”</span></p>
    </div>
  )
}

export default function HowItWorksBlock() {
  return <HowItWorks state={usePreviewState()} />
}
