import * as React from "react"
import { GithubIcon, GoogleIcon, Mail01Icon, ViewIcon, ViewOffIcon } from "@hugeicons/core-free-icons"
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
const MailIcon = icon(Mail01Icon)
const EyeIcon = icon(ViewIcon)
const EyeOffIcon = icon(ViewOffIcon)

/**
 * Sign in: the form on the left, kept plain, and on the right a pastel stage holding a small piece
 * of the product, so the page says what you are signing in to. Two providers, an email and a
 * password that can be shown, and a magic link for people who would rather not type one.
 *
 * `loading` is the request in flight, `error` a wrong password, which keeps the email and says how
 * to get back in. Wire `submit` to your auth provider.
 */

type BlockState = "ready" | "loading" | "error"

function usePreviewState(): BlockState {
  const v = new URLSearchParams(window.location.search).get("state")
  return v === "loading" || v === "error" ? v : "ready"
}

export function SignIn({ state = "ready" }: { state?: BlockState }) {
  const [email, setEmail] = React.useState(state === "ready" ? "" : "dana@northwind.example")
  const [password, setPassword] = React.useState(state === "ready" ? "" : "hunter22")
  const [shown, setShown] = React.useState(false)
  const [phase, setPhase] = React.useState<"idle" | "sending" | "wrong" | "linked">(state === "loading" ? "sending" : state === "error" ? "wrong" : "idle")
  React.useEffect(() => {
    setEmail(state === "ready" ? "" : "dana@northwind.example")
    setPassword(state === "ready" ? "" : "hunter22")
    setPhase(state === "loading" ? "sending" : state === "error" ? "wrong" : "idle")
  }, [state])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setPhase("sending")
    window.setTimeout(() => setPhase(password.length >= 8 ? "idle" : "wrong"), 900)
  }

  return (
    <div className="grid min-h-svh bg-background lg:grid-cols-2">
      <main className="flex flex-col px-6 py-8 md:px-12">
        <p className="flex items-center gap-2 text-[15px] font-semibold"><span data-tone="iris" className="size-5 rounded-md bg-[linear-gradient(140deg,var(--tone-edge),var(--tone-solid))]" />Acme</p>

        <div className="m-auto w-full max-w-sm py-10">
          <h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
          <p className="mt-1 text-[14px] text-muted-foreground">Sign in to see what your agents did overnight.</p>

          {phase === "linked" ? (
            <div role="status" data-tone="fern" className="cw-tone-soft mt-8 rounded-xl border p-5 text-[13.5px]">
              <p className="flex items-center gap-2 font-medium"><MailIcon />Check your inbox</p>
              <p className="mt-1.5">We sent a sign-in link to {email || "your email"}. It works for 15 minutes.</p>
              <button type="button" onClick={() => setPhase("idle")} className="mt-3 text-[13px] underline underline-offset-4">Use a password instead</button>
            </div>
          ) : (
            <>
              <div className="mt-8 grid grid-cols-2 gap-2">
                <Button variant="outline"><GoogleGlyph data-icon="inline-start" />Google</Button>
                <Button variant="outline"><GithubGlyph data-icon="inline-start" />GitHub</Button>
              </div>
              <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or with email<span className="h-px flex-1 bg-border" /></div>

              <form onSubmit={submit} className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="si-email" className="text-[13px] font-medium">Email</label>
                  <input id="si-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" className={input} />
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-baseline justify-between">
                    <label htmlFor="si-pass" className="text-[13px] font-medium">Password</label>
                    <a href="#" className="text-xs text-muted-foreground hover:text-foreground">Forgot it?</a>
                  </div>
                  <div className={cn("flex items-center rounded-md border bg-background pr-1 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50", phase === "wrong" ? "border-destructive" : "border-input")}>
                    <input id="si-pass" type={shown ? "text" : "password"} autoComplete="current-password" required value={password}
                      onChange={(e) => { setPassword(e.target.value); if (phase === "wrong") setPhase("idle") }}
                      aria-invalid={phase === "wrong" || undefined} aria-describedby={phase === "wrong" ? "si-error" : undefined}
                      className="h-9 min-w-0 flex-1 bg-transparent px-3 text-[13.5px] outline-none" />
                    <Button type="button" size="icon-xs" variant="ghost" aria-label={shown ? "Hide password" : "Show password"} onClick={() => setShown(!shown)}>{shown ? <EyeOffIcon className="size-3.5" /> : <EyeIcon className="size-3.5" />}</Button>
                  </div>
                  {phase === "wrong" && (
                    <p id="si-error" role="alert" className="text-xs text-destructive">
                      That password doesn't match. <button type="button" className="underline underline-offset-2" onClick={() => setPhase("linked")}>Email me a link</button> instead.
                    </p>
                  )}
                </div>
                <Button type="submit" className="w-full" disabled={phase === "sending"}>{phase === "sending" ? <><Spinner />Signing in</> : "Sign in"}</Button>
                <Button type="button" variant="ghost" className="w-full" onClick={() => setPhase("linked")}><MailIcon data-icon="inline-start" />Email me a sign-in link</Button>
              </form>
            </>
          )}
        </div>
        <p className="text-center text-xs text-muted-foreground">New here? <a href="#" className="text-foreground underline underline-offset-4">Create a workspace</a></p>
      </main>

      <aside aria-hidden data-tone="iris" className="relative m-3 hidden overflow-hidden rounded-2xl bg-[linear-gradient(160deg,var(--tone-soft)_5%,color-mix(in_oklab,var(--tone-edge)_80%,var(--tone-soft)))] lg:block">
        <div data-tone="clay" className="absolute -right-20 -bottom-24 size-96 rounded-full bg-(--tone-soft) opacity-70 blur-3xl" />
        <div className="absolute inset-x-12 top-1/2 -translate-y-1/2 space-y-3">
          <div className="bg-card rounded-xl border border-border/70 p-4 text-[13px] shadow-xl">
            <p className="text-xs text-muted-foreground">Overnight · 6 runs</p>
            {[["Refunded duplicate charge, Northwind", "fern", "Done"], ["Drafted outage email to 18 customers", "sun", "Waiting on you"], ["Opened PR #2318 for checkout fix", "fern", "Done"]].map(([t, tone, s]) => (
              <p key={t} className="mt-2.5 flex items-center gap-2"><span className="min-w-0 flex-1 truncate">{t}</span><span data-tone={tone} className="cw-tone-soft rounded-full border px-2 py-0.5 text-[11px] font-medium">{s}</span></p>
            ))}
          </div>
          <div className="bg-card ml-16 rounded-xl border border-border/70 p-4 text-[13px] shadow-xl">
            <p className="font-serif text-lg leading-snug">“I read three things over coffee and the rest was already done.”</p>
            <p className="mt-2 text-xs text-muted-foreground">Priya Raman, Northwind</p>
          </div>
        </div>
      </aside>
    </div>
  )
}

const input = "h-9 w-full rounded-md border border-input bg-background px-3 text-[13.5px] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

export default function SignInBlock() {
  return <SignIn state={usePreviewState()} />
}
