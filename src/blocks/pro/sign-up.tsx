import * as React from "react"
import { GithubIcon, GoogleIcon, ViewIcon, ViewOffIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

type IconProps = { className?: string }
const icon = (svg: IconSvgElement) =>
  function Icon({ className }: IconProps) {
    return <HugeiconsIcon icon={svg} strokeWidth={1.6} className={cn("size-4", className)} aria-hidden />
  }
const GithubGlyph = icon(GithubIcon)
const GoogleGlyph = icon(GoogleIcon)
const EyeIcon = icon(ViewIcon)
const EyeOffIcon = icon(ViewOffIcon)

/**
 * Sign up: one card, three fields. The password says what it still needs as you type, in words,
 * not a coloured bar that guesses; the work email fills the workspace name for you. On the right of
 * the card, what the free plan includes, so nobody signs up to find out.
 *
 * `loading` is the request in flight, `error` an email that already has an account, with the way
 * back in. Wire `submit` to your auth provider.
 */

type BlockState = "ready" | "loading" | "error"

const RULES: [string, (p: string) => boolean][] = [
  ["10 characters", (p) => p.length >= 10],
  ["a number", (p) => /\d/.test(p)],
  ["not your email", (p) => p.length > 0],
]

function usePreviewState(): BlockState {
  const v = new URLSearchParams(window.location.search).get("state")
  return v === "loading" || v === "error" ? v : "ready"
}

export function SignUp({ state = "ready" }: { state?: BlockState }) {
  const [email, setEmail] = React.useState(state === "ready" ? "" : "dana@northwind.example")
  const [password, setPassword] = React.useState(state === "ready" ? "" : "lanterns2026")
  const [workspace, setWorkspace] = React.useState(state === "ready" ? "" : "Northwind")
  const [shown, setShown] = React.useState(false)
  const [phase, setPhase] = React.useState<"idle" | "sending" | "taken">(state === "loading" ? "sending" : state === "error" ? "taken" : "idle")
  React.useEffect(() => {
    setEmail(state === "ready" ? "" : "dana@northwind.example"); setPassword(state === "ready" ? "" : "lanterns2026")
    setWorkspace(state === "ready" ? "" : "Northwind"); setPhase(state === "loading" ? "sending" : state === "error" ? "taken" : "idle")
  }, [state])

  const onEmail = (v: string) => {
    setEmail(v); if (phase === "taken") setPhase("idle")
    const domain = v.split("@")[1]?.split(".")[0]
    if (domain && !["gmail", "outlook", "yahoo", "icloud", "proton"].includes(domain)) setWorkspace(domain[0].toUpperCase() + domain.slice(1))
  }
  const rules = RULES.map(([label, test]) => [label, label === "not your email" ? password.length > 0 && !email.startsWith(password) : test(password)] as const)
  const ready = rules.every(([, ok]) => ok) && /@.+\./.test(email)

  return (
    <div data-pro className="flex min-h-svh items-center justify-center bg-background p-4">
      <div className="bg-card grid w-full max-w-3xl overflow-hidden rounded-2xl border border-border md:grid-cols-[1.15fr_1fr]">
        <form className="p-7 md:p-9" onSubmit={(e) => { e.preventDefault(); setPhase("sending"); window.setTimeout(() => setPhase(email.startsWith("dana@") ? "taken" : "idle"), 900) }}>
          <h1 className="text-xl font-semibold tracking-tight">Create your workspace</h1>
          <p className="mt-1 text-[13.5px] text-muted-foreground">Free for up to 3 agents. No card.</p>

          <div className="mt-6 grid grid-cols-2 gap-2">
            <Button type="button" variant="outline"><GoogleGlyph data-icon="inline-start" />Google</Button>
            <Button type="button" variant="outline"><GithubGlyph data-icon="inline-start" />GitHub</Button>
          </div>
          <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" /></div>

          <div className="space-y-4">
            <Field label="Work email" id="su-email" error={phase === "taken" ? <>That email already has a workspace. <a href="#" className="underline underline-offset-2">Sign in</a> instead.</> : undefined}>
              <input id="su-email" type="email" autoComplete="email" value={email} onChange={(e) => onEmail(e.target.value)} placeholder="you@company.com"
                aria-invalid={phase === "taken" || undefined} aria-describedby={phase === "taken" ? "su-email-error" : undefined}
                className={cn(input, phase === "taken" && "border-destructive")} />
            </Field>
            <Field label="Password" id="su-pass">
              <div className="flex items-center rounded-md border border-input bg-background pr-1 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
                <input id="su-pass" type={shown ? "text" : "password"} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} aria-describedby="su-rules" className="h-9 min-w-0 flex-1 bg-transparent px-3 text-[13.5px] outline-none" />
                <Button type="button" size="icon-xs" variant="ghost" aria-label={shown ? "Hide password" : "Show password"} onClick={() => setShown(!shown)}>{shown ? <EyeOffIcon className="size-3.5" /> : <EyeIcon className="size-3.5" />}</Button>
              </div>
              <p id="su-rules" className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
                {rules.map(([label, ok]) => (
                  <span key={label} className={cn("transition-colors", ok ? "text-foreground" : "text-muted-foreground")}>
                    <span aria-hidden className="mr-1">{ok ? "✓" : "·"}</span>{label}
                  </span>
                ))}
              </p>
            </Field>
            <Field label="Workspace name" id="su-ws">
              <input id="su-ws" value={workspace} onChange={(e) => setWorkspace(e.target.value)} placeholder="Filled from your email" className={input} />
            </Field>
          </div>

          <Button type="submit" className="mt-6 w-full" disabled={!ready || phase === "sending"}>{phase === "sending" ? <><Spinner />Creating</> : "Create workspace"}</Button>
          <p className="mt-3 text-center text-xs text-muted-foreground">By continuing you agree to the <a href="#" className="underline underline-offset-2">terms</a>.</p>
        </form>

        <aside className="border-t border-border bg-muted/40 p-7 md:border-t-0 md:border-l md:p-9">
          <p className="text-xs font-medium text-muted-foreground">Free plan</p>
          <ul className="mt-4 space-y-3.5 text-[13.5px]">
            {[["3 agents", "Running on any model you connect"], ["10k tokens a day", "Resets at midnight in your time zone"], ["Approvals", "Anything risky waits for you"], ["7 days of history", "Every run, step and answer"]].map(([t, d]) => (
              <li key={t}><span className="font-medium">{t}</span><span className="block text-xs text-muted-foreground">{d}</span></li>
            ))}
          </ul>
          <p className="mt-8 border-t border-border pt-4 text-xs text-muted-foreground">Upgrade when you need more seats. Your agents and history come with you.</p>
        </aside>
      </div>
    </div>
  )
}

const input = "h-9 w-full rounded-md border border-input bg-background px-3 text-[13.5px] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

function Field({ label, id, error, children }: { label: string; id: string; error?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-[13px] font-medium">{label}</label>
      {children}
      {error && <p id={`${id}-error`} role="alert" className="text-xs text-destructive">{error}</p>}
    </div>
  )
}

export default function SignUpBlock() {
  return <SignUp state={usePreviewState()} />
}
