import * as React from "react"
import { Shield01Icon, SmartPhone01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@/components/ui/input-otp"
import { Spinner } from "@/components/ui/spinner"

type IconProps = { className?: string }
const icon = (svg: IconSvgElement) =>
  function Icon({ className }: IconProps) {
    return <HugeiconsIcon icon={svg} strokeWidth={1.6} className={cn("size-4", className)} aria-hidden />
  }
const ShieldIcon = icon(Shield01Icon)
const PhoneIcon = icon(SmartPhone01Icon)

/**
 * Two-factor: the six digits from an authenticator app, checked the moment the last one is typed.
 * A backup code for when the phone is not to hand, and a resend that waits its turn. A wrong code
 * says how many tries are left before the account locks for a while.
 *
 * `loading` is the check in flight, `error` a wrong code. The right code here is 246810.
 */

type BlockState = "ready" | "loading" | "error"
const CODE = "246810"

function usePreviewState(): BlockState {
  const v = new URLSearchParams(window.location.search).get("state")
  return v === "loading" || v === "error" ? v : "ready"
}

export function TwoFactor({ state = "ready" }: { state?: BlockState }) {
  const [value, setValue] = React.useState(state === "ready" ? "" : state === "error" ? "246801" : "24681")
  const [phase, setPhase] = React.useState<"idle" | "checking" | "wrong" | "ok">(state === "loading" ? "checking" : state === "error" ? "wrong" : "idle")
  const [tries, setTries] = React.useState(state === "error" ? 2 : 3)
  const [backup, setBackup] = React.useState(false)
  const [wait, setWait] = React.useState(24)
  React.useEffect(() => {
    setValue(state === "ready" ? "" : state === "error" ? "246801" : "24681")
    setPhase(state === "loading" ? "checking" : state === "error" ? "wrong" : "idle"); setTries(state === "error" ? 2 : 3)
  }, [state])
  React.useEffect(() => {
    if (wait <= 0) return
    const t = window.setTimeout(() => setWait(wait - 1), 1000)
    return () => window.clearTimeout(t)
  }, [wait])

  const check = (v: string) => {
    setPhase("checking")
    window.setTimeout(() => {
      if (v === CODE) return setPhase("ok")
      setPhase("wrong"); setTries((t) => t - 1); setValue("")
    }, 700)
  }

  return (
    <div data-pro className="flex min-h-svh items-center justify-center bg-background p-4">
      <div className="bg-card w-full max-w-sm rounded-2xl border border-border p-7 text-center">
        <span className="mx-auto grid size-10 place-items-center rounded-full bg-muted"><ShieldIcon /></span>
        {phase === "ok" ? (
          <div role="status" className="mt-4">
            <h1 className="text-lg font-semibold">You're in</h1>
            <p className="mt-1 text-[13.5px] text-muted-foreground">This browser is trusted for 30 days.</p>
            <Button className="mt-6 w-full">Continue</Button>
          </div>
        ) : (
          <>
            <h1 className="mt-4 text-lg font-semibold">{backup ? "Use a backup code" : "Enter the code from your app"}</h1>
            <p className="mt-1 text-[13.5px] text-muted-foreground">{backup ? "One of the ten codes you saved when you turned this on." : "Open your authenticator and type the six digits for Acme."}</p>

            {backup ? (
              <form className="mt-6 space-y-3" onSubmit={(e) => { e.preventDefault(); setPhase("ok") }}>
                <label htmlFor="tf-backup" className="sr-only">Backup code</label>
                <input id="tf-backup" placeholder="xxxx-xxxx" className="h-10 w-full rounded-md border border-input bg-background px-3 text-center font-mono tracking-widest outline-none focus-visible:ring-3 focus-visible:ring-ring/50" />
                <Button type="submit" className="w-full">Verify</Button>
              </form>
            ) : (
              <div className="mt-6 flex flex-col items-center gap-3">
                <InputOTP
                  maxLength={6}
                  value={value}
                  onChange={(v) => { setValue(v); if (phase === "wrong") setPhase("idle"); if (v.length === 6) check(v) }}
                  disabled={phase === "checking" || tries <= 0}
                  aria-invalid={phase === "wrong" || undefined}
                  aria-describedby="tf-status"
                  autoComplete="one-time-code"
                >
                  <InputOTPGroup><InputOTPSlot index={0} /><InputOTPSlot index={1} /><InputOTPSlot index={2} /></InputOTPGroup>
                  <InputOTPSeparator />
                  <InputOTPGroup><InputOTPSlot index={3} /><InputOTPSlot index={4} /><InputOTPSlot index={5} /></InputOTPGroup>
                </InputOTP>
                <p id="tf-status" role={phase === "wrong" ? "alert" : "status"} className={cn("min-h-5 text-xs", phase === "wrong" ? "text-destructive" : "text-muted-foreground")}>
                  {phase === "checking" ? <span className="inline-flex items-center gap-1.5"><Spinner className="size-3" />Checking</span>
                    : phase === "wrong" ? (tries > 0 ? `That code didn't match. ${tries} ${tries === 1 ? "try" : "tries"} left.` : "Too many tries. Wait 15 minutes, or use a backup code.")
                    : "It changes every 30 seconds."}
                </p>
              </div>
            )}

            <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-xs">
              <button type="button" className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline" onClick={() => setBackup(!backup)}>
                {backup ? <span className="inline-flex items-center gap-1.5"><PhoneIcon className="size-3.5" />Use the app</span> : "Use a backup code"}
              </button>
              <button type="button" disabled={wait > 0} onClick={() => setWait(30)} className="text-muted-foreground tabular-nums enabled:hover:text-foreground disabled:opacity-60">
                {wait > 0 ? `Text me a code in ${wait}s` : "Text me a code"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default function TwoFactorBlock() {
  return <TwoFactor state={usePreviewState()} />
}
