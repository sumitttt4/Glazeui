import * as React from "react"
import { ArrowUp01Icon, CheckmarkCircle02Icon, Mail01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"

import { cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"

type IconProps = { className?: string }
const icon = (svg: IconSvgElement) =>
  function Icon({ className }: IconProps) {
    return <HugeiconsIcon icon={svg} strokeWidth={1.6} className={cn("size-4", className)} aria-hidden />
  }
const SendIcon = icon(ArrowUp01Icon)
const CheckIcon = icon(CheckmarkCircle02Icon)
const MailIcon = icon(Mail01Icon)

/**
 * How it works: four steps, each a small working picture of the product on a pastel stage of its
 * own. The page around them stays neutral, so the colour reads as the product and the steps read
 * in order. Copy is at the top of the file; the little screens are plain markup you can restyle.
 *
 * `loading` holds the grid's shape while the page streams in.
 */

type BlockState = "ready" | "loading"
type Tone = "clay" | "fern" | "ocean" | "iris"

const STEPS: { n: number; title: string; body: string; tone: Tone }[] = [
  { n: 1, title: "Tell it the job", body: "Describe the task in a sentence, or forward the email that started it.", tone: "clay" },
  { n: 2, title: "It does the legwork", body: "The agent reads your docs and tools, then plans the steps it will take.", tone: "fern" },
  { n: 3, title: "You check the draft", body: "Anything that leaves your workspace waits for a yes from you.", tone: "ocean" },
  { n: 4, title: "It follows through", body: "It sends, files and follows up, and tells you when someone replies.", tone: "iris" },
]

function usePreviewState(): BlockState {
  return new URLSearchParams(window.location.search).get("state") === "loading" ? "loading" : "ready"
}

export function HowItWorks({ state = "ready" }: { state?: BlockState }) {
  return (
    <div className="min-h-svh bg-background px-4 py-16 md:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="mx-auto max-w-xl text-center">
          <h1 className="text-3xl font-semibold tracking-tight text-balance md:text-4xl">From a sentence to done, in four steps</h1>
          <p className="mt-3 text-[15px] text-muted-foreground">No setup call, no workflow builder. You talk to it like a colleague.</p>
        </header>

        <ol className="mt-12 grid border-border md:grid-cols-2 md:border-y">
          {STEPS.map((s, i) => (
            <li key={s.n} className={cn("border-border p-4 md:p-6", i % 2 === 0 && "md:border-r", i < 2 && "md:border-b")}>
              {state === "loading" ? (
                <div aria-busy="true" className="space-y-3"><Skeleton className="aspect-[4/3] w-full rounded-xl" /><Skeleton className="h-4 w-40" /><Skeleton className="h-3 w-3/4" /></div>
              ) : (
                <>
                  <Stage tone={s.tone}>{[<Ask key={1} />, <Plan key={2} />, <Draft key={3} />, <Sent key={4} />][i]}</Stage>
                  <h2 className="mt-5 flex items-baseline gap-2.5 text-[15px] font-medium"><span className="font-serif text-lg text-muted-foreground tabular-nums">{s.n}</span>{s.title}</h2>
                  <p className="mt-1.5 max-w-sm text-[13.5px] leading-relaxed text-muted-foreground">{s.body}</p>
                </>
              )}
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}

/** A pastel stage: the tone's soft colour falling into a stronger one. */
function Stage({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return (
    <div data-tone={tone} className="flex aspect-[4/3] items-end justify-center overflow-hidden rounded-xl bg-[linear-gradient(165deg,var(--tone-soft)_10%,color-mix(in_oklab,var(--tone-edge)_70%,var(--tone-soft)))] px-6 pt-6 md:px-10 md:pt-8">
      <div className="bg-card flex h-full w-full flex-col gap-2 rounded-t-2xl border border-b-0 border-border/70 p-4 text-[12.5px] shadow-lg">{children}</div>
    </div>
  )
}

const Them = ({ children }: { children: React.ReactNode }) => <p className="max-w-[80%] self-start rounded-2xl rounded-bl-md bg-muted px-3 py-1.5">{children}</p>
const Me = ({ children }: { children: React.ReactNode }) => <p className="max-w-[80%] self-end rounded-2xl rounded-br-md bg-foreground px-3 py-1.5 text-background">{children}</p>

function Ask() {
  return (
    <>
      <Me>Find every customer hit by the 14:02 outage and draft an apology</Me>
      <Them>On it. Do you want credits offered, or just the explanation?</Them>
      <Me>Offer a week of credit</Me>
      <div className="mt-auto flex items-center gap-2 rounded-full border border-border px-3 py-1.5 text-muted-foreground">Message<span className="ml-auto grid size-5 place-items-center rounded-full bg-foreground text-background"><SendIcon className="size-3" /></span></div>
    </>
  )
}

function Plan() {
  const rows = [["Searched tickets 14:00–15:00", true], ["Matched 18 accounts", true], ["Looked up plan and seats", true], ["Writing the draft", false]] as const
  return (
    <>
      <p className="font-medium">Plan</p>
      {rows.map(([t, done]) => (
        <p key={t} className="flex items-center gap-2 text-muted-foreground">
          {done ? <CheckIcon className="size-3.5 text-emerald-600 dark:text-emerald-400" /> : <span className="size-3.5 animate-pulse rounded-full border-2 border-current" />}
          <span className={cn(!done && "text-foreground")}>{t}</span>
        </p>
      ))}
    </>
  )
}

function Draft() {
  return (
    <>
      <p className="flex items-center gap-2 text-muted-foreground"><MailIcon className="size-3.5" />To 18 customers</p>
      <p className="font-medium">About Tuesday's outage</p>
      <p className="text-muted-foreground">Hi Dana, checkout was down for 41 minutes on Tuesday. That was on us. We've added a week of credit to your account…</p>
      <div className="mt-auto flex gap-1.5">
        <span className="rounded-full bg-foreground px-3 py-1 text-background">Send</span>
        <span className="rounded-full border border-border px-3 py-1">Edit</span>
        <span className="rounded-full border border-border px-3 py-1">Skip</span>
      </div>
    </>
  )
}

function Sent() {
  return (
    <>
      <Them>Sent to 18. I'll follow up Thursday with anyone who doesn't open it.</Them>
      <p className="text-center text-[11px] text-muted-foreground">Today 4:12 PM</p>
      <Them>Dana from Northwind replied: “Thanks for the heads up, credit appreciated.”</Them>
      <span data-tone="fern" className="cw-tone-soft mt-auto self-start rounded-full border px-2.5 py-0.5 text-[11px] font-medium">3 replies so far</span>
    </>
  )
}

export default function HowItWorksBlock() {
  return <HowItWorks state={usePreviewState()} />
}
