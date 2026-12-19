import * as React from "react"
import { Alert02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"

import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"

type IconProps = { className?: string }
const icon = (svg: IconSvgElement) =>
  function Icon({ className }: IconProps) {
    return <HugeiconsIcon icon={svg} strokeWidth={1.8} className={cn("size-4", className)} aria-hidden />
  }
const AlertIcon = icon(Alert02Icon)

/**
 * Prompt versions: a prompt's history with the eval score beside each version, and the change
 * against what is live, line by line. Promoting a version that scores lower asks you to say so
 * first; promoting one that scores the same or better is one click.
 *
 * `loading` while history loads, `empty` a prompt with one version, `error` a promote that the
 * server refused. Versions and lines are made up at the top of the file.
 */

type BlockState = "ready" | "loading" | "empty" | "error"
type Line = { t: " " | "+" | "-"; s: string }

type Version = { v: number; by: string; at: string; note: string; score: number; pass: number; text: string[] }

const CASES = 48
const B = {
  role: "You are Acme's support agent. Answer billing and account questions.",
  warm: "Be warm and plain. Lead with the answer, then the why.",
  passages: "Use only the passages you are given. If they don't cover it, say so.",
  long: "Keep answers under 120 words.",
  short: "Keep answers under 80 words.",
  cite: "Cite the passage you used, as (Policy §x.y).",
  refunds: "Refunds under $2,000 need a verified customer. Above that, hand off.",
}

const VERSIONS: Version[] = [
  { v: 14, by: "Dana Ortiz", at: "Today, 11:20", note: "Shorter answers, warmer tone", score: 0.84, pass: 40, text: [B.role, B.warm, B.passages, B.short, B.refunds] },
  { v: 13, by: "Maya Chen", at: "Dec 12", note: "Cite the policy section", score: 0.88, pass: 42, text: [B.role, B.passages, B.long, B.cite, B.refunds] },
  { v: 12, by: "Maya Chen", at: "Dec 4", note: "Hand off refunds over $2,000", score: 0.81, pass: 39, text: [B.role, B.passages, B.long, B.refunds] },
  { v: 11, by: "Arjun Rao", at: "Nov 27", note: "First version with passages", score: 0.74, pass: 35, text: [B.role, B.passages, B.long] },
]

/** Line diff by longest common subsequence: what turns `from` into `to`. */
function diff(from: string[], to: string[]): Line[] {
  const L = from.map(() => to.map(() => 0))
  const at = (i: number, j: number) => (i < from.length && j < to.length ? L[i][j] : 0)
  for (let i = from.length - 1; i >= 0; i--)
    for (let j = to.length - 1; j >= 0; j--) L[i][j] = from[i] === to[j] ? at(i + 1, j + 1) + 1 : Math.max(at(i + 1, j), at(i, j + 1))
  const out: Line[] = []
  let i = 0, j = 0
  while (i < from.length || j < to.length) {
    if (i < from.length && j < to.length && from[i] === to[j]) { out.push({ t: " ", s: from[i] }); i++; j++ }
    else if (j < to.length && (i >= from.length || at(i, j + 1) >= at(i + 1, j))) out.push({ t: "+", s: to[j++] })
    else out.push({ t: "-", s: from[i++] })
  }
  return out
}

const LIVE = 13

function usePreviewState(): BlockState {
  const v = new URLSearchParams(window.location.search).get("state")
  return v === "loading" || v === "empty" || v === "error" ? v : "ready"
}

export function PromptVersions({ state = "ready" }: { state?: BlockState }) {
  const [sel, setSel] = React.useState(14)
  const [live, setLive] = React.useState(LIVE)
  const [confirm, setConfirm] = React.useState(false)
  const [phase, setPhase] = React.useState<"idle" | "promoting" | "refused">("idle")
  React.useEffect(() => { setSel(14); setLive(LIVE); setConfirm(false); setPhase("idle") }, [state])

  const version = VERSIONS.find((x) => x.v === sel)!
  const liveVersion = VERSIONS.find((x) => x.v === live)!
  const delta = version.score - liveVersion.score
  const worse = delta < -0.005

  const promote = () => {
    setPhase("promoting")
    window.setTimeout(() => {
      if (state === "error") { setPhase("refused"); return }
      setLive(sel); setConfirm(false); setPhase("idle")
    }, 800)
  }

  return (
    <div data-pro className="min-h-svh bg-background p-4 md:p-8">
      <div className="bg-card mx-auto grid max-w-5xl overflow-hidden rounded-xl border border-border md:grid-cols-[17rem_1fr]">
        <aside className="border-b border-border md:border-r md:border-b-0">
          <header className="px-5 pt-5 pb-3">
            <p className="font-mono text-xs text-muted-foreground">support-bot / system</p>
            <h2 className="mt-1 text-[15px] font-semibold">Prompt versions</h2>
          </header>
          {state === "loading" ? (
            <div aria-busy="true" aria-label="Loading versions" className="space-y-4 px-5 py-3">{[0, 1, 2, 3].map((i) => <div key={i} className="space-y-2"><Skeleton className="h-3 w-24" /><Skeleton className="h-3 w-40" /></div>)}</div>
          ) : (
            <ul role="listbox" aria-label="Versions" className="px-2 pb-3">
              {(state === "empty" ? VERSIONS.slice(3) : VERSIONS).map((x) => {
                const on = x.v === sel || (state === "empty")
                return (
                  <li key={x.v}>
                    <button role="option" aria-selected={on} onClick={() => { setSel(x.v); setConfirm(false); setPhase("idle") }} className={cn("w-full rounded-lg px-3 py-2.5 text-left transition-colors", on ? "bg-muted" : "hover:bg-muted/50")}>
                      <span className="flex items-center justify-between gap-2 text-[13px]">
                        <span className="font-medium">v{x.v}{x.v === live && state !== "empty" && <span className="ml-2 rounded-full border border-border px-1.5 py-px text-[10.5px] font-normal text-muted-foreground">Live</span>}{x.v === 14 && state !== "empty" && <span className="ml-2 text-[11px] font-normal text-muted-foreground">Draft</span>}</span>
                        <span className="font-mono text-xs tabular-nums text-muted-foreground">{x.score.toFixed(2)}</span>
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-muted-foreground">{x.note}</span>
                      <span className="mt-1 flex items-center gap-1.5 text-[11px] text-muted-foreground/80"><Person name={x.by} />{x.by} · {x.at}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </aside>

        <section className="min-w-0">
          {state === "loading" ? (
            <div aria-hidden className="space-y-3 p-6"><Skeleton className="h-5 w-56" /><Skeleton className="h-3 w-72" /><Skeleton className="mt-6 h-40 w-full" /></div>
          ) : state === "empty" ? (
            <div className="p-6">
              <h3 className="text-[15px] font-semibold">v11 is the only version</h3>
              <p className="mt-1 text-[13px] text-muted-foreground">Edit the prompt to start a draft. Each save runs the 48 eval cases, so you'll see the score before anything goes live.</p>
              <pre className="mt-5 rounded-lg border border-border bg-muted/40 p-4 text-[12.5px] leading-6 whitespace-pre-wrap">{VERSIONS[3].text.join("\n")}</pre>
              <Button className="mt-5">Start a draft</Button>
            </div>
          ) : (
            <>
              <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border px-6 py-5">
                <div>
                  <h3 className="text-[15px] font-semibold">v{sel} {sel === live ? "is live" : `against v${live}`}</h3>
                  <p className="mt-1 text-[13px] text-muted-foreground">
                    {sel === live ? `Passes ${version.pass} of ${CASES} cases.` : <>Scores {version.score.toFixed(2)} against {liveVersion.score.toFixed(2)}: <span className={cn(worse && "font-medium text-foreground")}>{worse ? `${delta.toFixed(2)}, ${version.pass} of ${CASES} cases pass` : `+${delta.toFixed(2)}`}</span></>}
                  </p>
                </div>
                {sel !== live && !confirm && (
                  <Button size="sm" variant={worse ? "outline" : "default"} onClick={() => (worse ? setConfirm(true) : promote())} disabled={phase === "promoting"}>
                    {phase === "promoting" ? <><Spinner />Promoting</> : `Make v${sel} live`}
                  </Button>
                )}
              </header>

              {confirm && phase !== "refused" && (
                <div data-tone="sun" className="cw-tone-soft flex flex-wrap items-center gap-3 border-b px-6 py-3 text-[13px]">
                  <AlertIcon className="size-4 shrink-0" />
                  <span className="flex-1">v{sel} passes {liveVersion.pass - version.pass} fewer cases than v{live}. Customers see it on their next message.</span>
                  <Button size="sm" variant="ghost" onClick={() => setConfirm(false)}>Keep v{live}</Button>
                  <Button size="sm" onClick={promote} disabled={phase === "promoting"}>{phase === "promoting" ? <><Spinner />Promoting</> : `Make v${sel} live anyway`}</Button>
                </div>
              )}
              {phase === "refused" && (
                <div role="alert" className="flex flex-wrap items-center gap-3 border-b border-border bg-muted/50 px-6 py-3 text-[13px]">
                  <AlertIcon className="size-4 shrink-0" />
                  <span className="flex-1">Not promoted. Your workspace needs a second person to approve prompts that score lower. We sent it to Maya.</span>
                  <Button size="sm" variant="ghost" onClick={() => { setPhase("idle"); setConfirm(false) }}>OK</Button>
                </div>
              )}

              <div className="p-6">
                {sel === live ? (
                  <pre className="rounded-lg border border-border bg-muted/40 p-4 text-[12.5px] leading-6 whitespace-pre-wrap">{version.text.join("\n")}</pre>
                ) : (
                  <ol aria-label={`Changes from v${live} to v${sel}`} className="overflow-hidden rounded-lg border border-border font-mono text-[12.5px] leading-6">
                    {diff(liveVersion.text, version.text).map((l, i) => (
                      <li key={i} className={cn("flex gap-3 px-4", l.t === "+" && "bg-emerald-500/[.07]", l.t === "-" && "bg-rose-500/[.07] text-muted-foreground line-through decoration-rose-500/40")}>
                        <span aria-hidden className={cn("w-3 shrink-0 select-none", l.t === "+" ? "text-emerald-700 dark:text-emerald-400" : l.t === "-" ? "text-rose-700 dark:text-rose-400" : "text-muted-foreground/50")}>{l.t === " " ? "" : l.t}</span>
                        <span className="sr-only">{l.t === "+" ? "Added: " : l.t === "-" ? "Removed: " : ""}</span>
                        <span className="min-w-0 py-0.5 whitespace-pre-wrap">{l.s}</span>
                      </li>
                    ))}
                  </ol>
                )}
                <p className="mt-4 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"><Person name={version.by} />{version.by}, {version.at} · {version.note}</p>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  )
}

export default function PromptVersionsBlock() {
  return <PromptVersions state={usePreviewState()} />
}

function Person({ name }: { name: string }) {
  return (
    <Avatar aria-hidden className="size-4 after:hidden">
      <AvatarFallback className="bg-foreground/10 text-[7.5px] font-semibold text-foreground">{name.split(" ").map((s) => s[0]).join("")}</AvatarFallback>
    </Avatar>
  )
}
