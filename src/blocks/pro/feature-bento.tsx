import * as React from "react"
import { Key01Icon, Search01Icon, Shield01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import { TokenCounter } from "@/components/ui/token-counter"

type IconProps = { className?: string }
const icon = (svg: IconSvgElement) =>
  function Icon({ className }: IconProps) {
    return <HugeiconsIcon icon={svg} strokeWidth={1.6} className={cn("size-4", className)} aria-hidden />
  }
const KeyIcon = icon(Key01Icon)
const SearchIcon = icon(Search01Icon)
const ShieldIcon = icon(Shield01Icon)

/**
 * Feature bento: a grid of features where every tile is a working piece of the product rather than
 * a picture of it. A command search that filters, a token budget that fills, a chart of the week,
 * an approval that can be switched on, and a material swap that changes the tile it sits on.
 *
 * `loading` is shown while the page's data comes in. Copy and numbers are at the top of the file.
 */

type BlockState = "ready" | "loading"

const COMMANDS = ["Open run 1,284", "New agent", "Invite teammate", "Rotate API key", "Export audit log", "Switch workspace"]
const WEEK = [38, 44, 41, 57, 52, 66, 71]
const DAYS = ["M", "T", "W", "T", "F", "S", "S"]

function usePreviewState(): BlockState {
  return new URLSearchParams(window.location.search).get("state") === "loading" ? "loading" : "ready"
}

export function FeatureBento({ state = "ready" }: { state?: BlockState }) {
  return (
    <div data-pro className="min-h-svh bg-background px-4 py-14 md:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="max-w-xl">
          <p className="text-xs font-medium text-muted-foreground">Platform</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-balance">Everything an agent needs to work in production</h1>
          <p className="mt-3 text-[15px] text-muted-foreground text-pretty">Search, budgets, approvals and keys, in one place and on by default.</p>
        </header>

        {state === "loading" ? (
          <div aria-busy="true" aria-label="Loading features" className="mt-10 grid auto-rows-[248px] gap-3 md:grid-cols-6">
            {["md:col-span-4", "md:col-span-2", "md:col-span-2", "md:col-span-2", "md:col-span-2"].map((c, i) => (
              <div key={i} className={cn("bg-card space-y-3 rounded-xl border border-border p-5", c)}>
                <Skeleton className="h-3 w-24" /><Skeleton className="h-3 w-3/4" /><Skeleton className="mt-6 h-24 w-full" />
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-10 grid gap-3 md:auto-rows-[248px] md:grid-cols-6">
            <Tile className="md:col-span-4" title="Command everything" body="One search for runs, agents, people and settings.">
              <CommandTile />
            </Tile>
            <Tile className="md:col-span-2" title="Budgets you can see" body="Every run counts its tokens against the limit you set.">
              <BudgetTile />
            </Tile>
            <Tile className="md:col-span-2" title="Runs this week" body="Up 87% since Monday.">
              <ChartTile />
            </Tile>
            <Tile className="md:col-span-2" title="Ask before acting" body="Risky calls wait for a person.">
              <ApprovalTile />
            </Tile>
            <Tile className="md:col-span-2" title="Your keys, scoped" body="Each agent gets only what it needs.">
              <KeysTile />
            </Tile>
          </div>
        )}
      </div>
    </div>
  )
}

function Tile({ title, body, className, children }: { title: string; body: string; className?: string; children: React.ReactNode }) {
  return (
    <section aria-label={title} className={cn("bg-card flex min-h-[248px] flex-col overflow-hidden rounded-xl border border-border p-5", className)}>
      <h2 className="text-[14px] font-medium">{title}</h2>
      <p className="mt-1 text-[13px] text-muted-foreground">{body}</p>
      <div className="mt-4 flex min-h-0 flex-1 flex-col justify-end">{children}</div>
    </section>
  )
}

function CommandTile() {
  const [q, setQ] = React.useState("")
  const hits = COMMANDS.filter((c) => c.toLowerCase().includes(q.toLowerCase())).slice(0, 3)
  return (
    <div className="rounded-lg border border-border bg-background">
      <label className="flex h-9 items-center gap-2 border-b border-border px-3">
        <SearchIcon className="size-3.5 text-muted-foreground" />
        <span className="sr-only">Search commands</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type a command" className="min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-muted-foreground" />
        <kbd className="rounded border border-border px-1 font-mono text-[10px] text-muted-foreground">⌘K</kbd>
      </label>
      <ul className="p-1 text-[13px]">
        {hits.length ? hits.map((h, i) => (
          <li key={h} className={cn("rounded-md px-2.5 py-1.5", i === 0 ? "bg-muted text-foreground" : "text-muted-foreground")}>{h}</li>
        )) : <li className="px-2.5 py-1.5 text-muted-foreground">Nothing matches “{q}”</li>}
      </ul>
    </div>
  )
}

function BudgetTile() {
  const [used, setUsed] = React.useState(118_000)
  return (
    <div className="space-y-3">
      <p className="text-2xl font-semibold tracking-tight tabular-nums">{Math.round(used / 1000)}k<span className="text-[13px] font-normal text-muted-foreground"> of 200k tokens</span></p>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-foreground/70 transition-[width] duration-500" style={{ width: `${(used / 200_000) * 100}%` }} /></div>
      <div className="flex items-center justify-between gap-2">
      <TokenCounter used={used} limit={200_000} costPerMillion={3} parts={[{ label: "Prompts", tokens: Math.round(used * 0.62) }, { label: "Tools", tokens: Math.round(used * 0.38) }]} />
      <Button size="xs" variant="outline" onClick={() => setUsed((u) => (u >= 190_000 ? 40_000 : u + 24_000))}>Run once more</Button>
      </div>
    </div>
  )
}

function ChartTile() {
  const max = Math.max(...WEEK)
  return (
    <div className="flex h-24 items-end gap-1.5" role="img" aria-label={`Runs per day: ${WEEK.join(", ")}`}>
      {WEEK.map((v, i) => (
        <div key={i} className="flex flex-1 flex-col items-center gap-1">
          <div className={cn("w-full rounded-sm", i === WEEK.length - 1 ? "bg-foreground/80" : "bg-foreground/15")} style={{ height: `${(v / max) * 72}px` }} />
          <span className="text-[10px] text-muted-foreground">{DAYS[i]}</span>
        </div>
      ))}
    </div>
  )
}

function ApprovalTile() {
  const [on, setOn] = React.useState(true)
  return (
    <div className="rounded-lg border border-border bg-background p-3 text-[13px]">
      <label className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2"><ShieldIcon className="size-3.5 text-muted-foreground" />Approve writes</span>
        <Switch size="sm" checked={on} onCheckedChange={setOn} />
      </label>
      <p className="mt-2 text-xs text-muted-foreground">{on ? "github.pulls.create waits for you." : "Agents write without asking."}</p>
    </div>
  )
}

function KeysTile() {
  const [shown, setShown] = React.useState(false)
  return (
    <div className="space-y-1.5 text-[12.5px]">
      {[["ops-agent", "repo:read, pulls:write"], ["support-bot", "tickets:read"]].map(([name, scope]) => (
        <div key={name} className="flex items-center gap-2 rounded-md border border-border bg-background px-2.5 py-1.5">
          <KeyIcon className="size-3.5 text-muted-foreground" />
          <span className="font-medium">{name}</span>
          <span className="ml-auto truncate font-mono text-[11px] text-muted-foreground">{shown ? scope : "••••••••"}</span>
        </div>
      ))}
      <Button size="xs" variant="ghost" onClick={() => setShown((s) => !s)}>{shown ? "Hide scopes" : "Show scopes"}</Button>
    </div>
  )
}

export default function FeatureBentoBlock() {
  return <FeatureBento state={usePreviewState()} />
}
