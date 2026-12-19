import * as React from "react"
import { Alert02Icon, Wrench01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"

type IconProps = { className?: string }
const icon = (svg: IconSvgElement) =>
  function Icon({ className }: IconProps) {
    return <HugeiconsIcon icon={svg} strokeWidth={1.6} className={cn("size-4", className)} aria-hidden />
  }
const AlertIcon = icon(Alert02Icon)
const ToolIcon = icon(Wrench01Icon)

/**
 * Tool permissions: what each agent may do with each tool, in one grid. Every cell is one of three
 * answers: do it, ask first, or never. Changes are held until saved, and the bar at the bottom says
 * how many and which way they go, so loosening a rule is never a quiet click.
 *
 * `loading` while rules are fetched, `empty` before any tool is connected, `error` a save that
 * failed. Agents, tools and rules are at the top of the file.
 */

type BlockState = "ready" | "loading" | "empty" | "error"
type Rule = "allow" | "ask" | "block"

const AGENTS = ["ops-agent", "support-bot", "billing-bot", "data-agent"]
const TOOLS = [
  { id: "github", name: "GitHub", scope: "pull requests" },
  { id: "mail", name: "Email", scope: "send as team" },
  { id: "stripe", name: "Stripe", scope: "refunds" },
  { id: "sql", name: "Warehouse", scope: "write SQL" },
  { id: "slack", name: "Slack", scope: "post messages" },
]
const START: Record<string, Rule> = {
  "ops-agent:github": "ask", "ops-agent:mail": "block", "ops-agent:stripe": "block", "ops-agent:sql": "ask", "ops-agent:slack": "allow",
  "support-bot:github": "block", "support-bot:mail": "ask", "support-bot:stripe": "block", "support-bot:sql": "block", "support-bot:slack": "allow",
  "billing-bot:github": "block", "billing-bot:mail": "ask", "billing-bot:stripe": "ask", "billing-bot:sql": "block", "billing-bot:slack": "allow",
  "data-agent:github": "block", "data-agent:mail": "block", "data-agent:stripe": "block", "data-agent:sql": "ask", "data-agent:slack": "allow",
}
const LABEL: Record<Rule, string> = { allow: "Allow", ask: "Ask", block: "Never" }
const ORDER: Rule[] = ["allow", "ask", "block"]
const LOOSENESS: Record<Rule, number> = { block: 0, ask: 1, allow: 2 }

function usePreviewState(): BlockState {
  const v = new URLSearchParams(window.location.search).get("state")
  return v === "loading" || v === "empty" || v === "error" ? v : "ready"
}

export function ToolPermissions({ state = "ready" }: { state?: BlockState }) {
  const [saved, setSaved] = React.useState(START)
  const [rules, setRules] = React.useState(state === "error" ? { ...START, "billing-bot:stripe": "allow" as Rule } : START)
  const [phase, setPhase] = React.useState<"idle" | "saving" | "failed">(state === "error" ? "failed" : "idle")
  React.useEffect(() => { setSaved(START); setRules(state === "error" ? { ...START, "billing-bot:stripe": "allow" } : START); setPhase(state === "error" ? "failed" : "idle") }, [state])

  const changed = Object.keys(rules).filter((k) => rules[k] !== saved[k])
  const looser = changed.filter((k) => LOOSENESS[rules[k]] > LOOSENESS[saved[k]]).length

  const save = () => { setPhase("saving"); window.setTimeout(() => { setSaved(rules); setPhase("idle") }, 800) }

  return (
    <div data-pro className="min-h-svh bg-background p-4 md:p-8">
      <div className="bg-card mx-auto max-w-5xl overflow-hidden rounded-xl border border-border">
        <header className="border-b border-border px-5 py-4">
          <h1 className="text-[15px] font-medium">Tool permissions</h1>
          <p className="mt-0.5 text-[13px] text-muted-foreground">What each agent may do without you. “Ask” sends it to Approvals first.</p>
        </header>

        {state === "loading" ? (
          <div aria-busy="true" className="space-y-2 p-5">{Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
        ) : state === "empty" ? (
          <Empty className="py-16">
            <EmptyHeader>
              <EmptyMedia variant="icon"><ToolIcon /></EmptyMedia>
              <EmptyTitle>No tools connected</EmptyTitle>
              <EmptyDescription>Connect GitHub, email or your database, and you'll set here what each agent may do with them.</EmptyDescription>
            </EmptyHeader>
            <Button variant="outline">Connect a tool</Button>
          </Empty>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-[13px]">
                <thead>
                  <tr className="border-b border-border text-left text-xs text-muted-foreground">
                    <th className="px-5 py-2.5 font-normal">Tool</th>
                    {AGENTS.map((a) => <th key={a} scope="col" className="px-3 py-2.5 font-mono font-normal">{a}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {TOOLS.map((t) => (
                    <tr key={t.id} className="border-b border-border last:border-0">
                      <th scope="row" className="px-5 py-3 text-left font-normal"><span className="font-medium">{t.name}</span><span className="block text-xs text-muted-foreground">{t.scope}</span></th>
                      {AGENTS.map((a) => {
                        const key = `${a}:${t.id}`
                        return (
                          <td key={a} className="px-3 py-3">
                            <Segmented label={`${t.name} for ${a}`} value={rules[key]} dirty={rules[key] !== saved[key]} onChange={(r) => { setRules({ ...rules, [key]: r }); if (phase === "failed") setPhase("idle") }} />
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {(changed.length > 0 || phase === "failed") && (
              <footer className="flex flex-wrap items-center gap-3 border-t border-border bg-muted/40 px-5 py-3 text-[13px]">
                {phase === "failed" ? (
                  <span role="alert" className="flex items-center gap-2 text-destructive"><AlertIcon className="size-4" />Not saved: the connection dropped. Your changes are still here.</span>
                ) : (
                  <span>{changed.length} change{changed.length === 1 ? "" : "s"}{looser > 0 && <span data-tone="sun" className="text-(--tone-ink)"> · {looser} give{looser === 1 ? "s" : ""} an agent more freedom</span>}</span>
                )}
                <span className="ml-auto flex gap-2">
                  <Button size="sm" variant="ghost" onClick={() => { setRules(saved); setPhase("idle") }}>Discard</Button>
                  <Button size="sm" onClick={save} disabled={phase === "saving"}>{phase === "saving" ? <><Spinner />Saving</> : phase === "failed" ? "Try again" : "Save"}</Button>
                </span>
              </footer>
            )}
          </>
        )}
      </div>
    </div>
  )
}

function Segmented({ label, value, dirty, onChange }: { label: string; value: Rule; dirty: boolean; onChange: (r: Rule) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className={cn("inline-flex rounded-md border p-0.5 text-[11.5px]", dirty ? "border-foreground/40" : "border-border")}>
      {ORDER.map((r) => (
        <button key={r} type="button" role="radio" aria-checked={value === r} onClick={() => onChange(r)}
          className={cn("rounded px-2 py-0.5 transition-colors", value === r ? (r === "block" ? "bg-muted text-muted-foreground" : "bg-foreground text-background") : "text-muted-foreground hover:text-foreground")}>
          {LABEL[r]}
        </button>
      ))}
    </div>
  )
}

export default function ToolPermissionsBlock() {
  return <ToolPermissions state={usePreviewState()} />
}
