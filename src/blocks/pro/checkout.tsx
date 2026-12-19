import * as React from "react"
import { Alert02Icon, CheckmarkCircle02Icon, CreditCardIcon, LockPasswordIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"

import { AnimatedNumber } from "@/components/ui/animated-number"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"

type IconProps = { className?: string }
const icon = (svg: IconSvgElement) =>
  function Icon({ className }: IconProps) {
    return <HugeiconsIcon icon={svg} strokeWidth={1.6} className={cn("size-4", className)} aria-hidden />
  }
const AlertIcon = icon(Alert02Icon)
const CheckIcon = icon(CheckmarkCircle02Icon)
const CardIcon = icon(CreditCardIcon)
const LockIcon = icon(LockPasswordIcon)

/**
 * Checkout: the page between "Upgrade" and a paid account. On the left, what is being bought on a
 * tinted panel: the plan, seats you can change, a top-up of credits and the total
 * with tax. On the right, how to pay: a method, the card, the billing country.
 *
 * `loading` while the session is prepared, `error` a declined card with what to do about it. A good
 * card shows the receipt in place. Nothing is charged: wire `pay` to your provider's checkout.
 */

type BlockState = "ready" | "loading" | "error"
type Method = "card" | "upi" | "paypal"

const PLAN = { name: "Team", price: 19 }
const CREDITS = [0, 10, 25, 50]
const TAX = 0.18

function usePreviewState(): BlockState {
  const v = new URLSearchParams(window.location.search).get("state")
  return v === "loading" || v === "error" ? v : "ready"
}

const USD = { style: "currency", currency: "USD" } as const
const money = (n: number) => `$${n.toFixed(2)}`
const Money = ({ value }: { value: number }) => <AnimatedNumber value={value} format={USD} />

export function Checkout({ state = "ready" }: { state?: BlockState }) {
  const [seats, setSeats] = React.useState(5)
  const [credits, setCredits] = React.useState(10)
  const [method, setMethod] = React.useState<Method>("card")
  const [phase, setPhase] = React.useState<"idle" | "paying" | "declined" | "paid">(state === "error" ? "declined" : "idle")
  React.useEffect(() => setPhase(state === "error" ? "declined" : "idle"), [state])

  const subtotal = PLAN.price * seats + credits
  const tax = subtotal * TAX
  const total = subtotal + tax

  const pay = (e: React.FormEvent) => {
    e.preventDefault()
    setPhase("paying")
    window.setTimeout(() => setPhase("paid"), 1100)
  }

  return (
    <div data-pro className="flex min-h-svh items-center justify-center bg-background p-4 md:p-8">
      <div className="bg-card grid w-full max-w-4xl overflow-hidden rounded-2xl border border-border md:grid-cols-[1fr_1.05fr]">
        <section
          aria-label="Order summary"
          data-tone="fern"
          className="relative border-b border-border bg-muted/40 p-6 md:border-r md:border-b-0 md:p-8"
        >
          <p className="text-[13px] text-muted-foreground">Upgrade Acme to</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Glaze {PLAN.name}</h1>
          {state === "loading" ? (
            <div aria-busy="true" className="mt-8 space-y-3"><Skeleton className="h-14 w-full" /><Skeleton className="h-14 w-full" /><Skeleton className="mt-6 h-20 w-full" /></div>
          ) : (
            <>
              <div className="bg-card mt-7 divide-y divide-border rounded-xl border border-border text-[13.5px]">
                <div className="flex items-center gap-3 p-3.5">
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">Seats</span>
                    <span className="block text-xs text-muted-foreground">{money(PLAN.price)} each, per month</span>
                  </span>
                  <div className="flex items-center rounded-md border border-border">
                    <button type="button" aria-label="One seat fewer" onClick={() => setSeats(Math.max(1, seats - 1))} className="grid size-7 place-items-center text-muted-foreground hover:text-foreground">−</button>
                    <span className="w-7 text-center tabular-nums" aria-live="polite"><AnimatedNumber value={seats} duration={400} /></span>
                    <button type="button" aria-label="One seat more" onClick={() => setSeats(seats + 1)} className="grid size-7 place-items-center text-muted-foreground hover:text-foreground">+</button>
                  </div>
                </div>
                <div className="p-3.5">
                  <span className="block font-medium">Agent credits</span>
                  <span className="block text-xs text-muted-foreground">Used once the included 2M tokens run out</span>
                  <div role="radiogroup" aria-label="Credits" className="mt-2.5 flex gap-1.5">
                    {CREDITS.map((c) => (
                      <button key={c} type="button" role="radio" aria-checked={credits === c} onClick={() => setCredits(c)}
                        className={cn("h-7 flex-1 rounded-md border text-xs tabular-nums transition-colors", credits === c ? "border-foreground/40 bg-background font-medium" : "border-border hover:bg-muted")}>
                        {c ? `$${c}` : "None"}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <dl className="mt-6 space-y-2 text-[13.5px]">
                <Line label={<>{PLAN.name} × <AnimatedNumber value={seats} /></>} value={<Money value={PLAN.price * seats} />} />
                {credits > 0 && <Line label="Credits" value={<Money value={credits} />} />}
                <Line label="GST 18%" value={<Money value={tax} />} muted />
                <div className="flex items-baseline justify-between border-t border-border pt-3">
                  <dt className="font-medium">Due today</dt>
                  <dd className="text-2xl font-semibold tracking-tight tabular-nums"><Money value={total} /></dd>
                </div>
              </dl>
              <p className="mt-2 text-xs text-muted-foreground">Then <Money value={PLAN.price * seats * (1 + TAX)} /> a month. Cancel any time.</p>
            </>
          )}
        </section>

        <section aria-label="Payment" className="p-6 md:p-8">
          {phase === "paid" ? (
            <div role="status" className="flex h-full flex-col items-center justify-center py-10 text-center">
              <span data-tone="fern" className="cw-tone-soft grid size-12 place-items-center rounded-full border"><CheckIcon className="size-5" /></span>
              <h2 className="mt-4 text-lg font-semibold">Payment received</h2>
              <p className="mt-1 text-[13px] text-muted-foreground">{money(total)} paid. A receipt is on its way to finance@acme.example.</p>
              <Button className="mt-6">Back to the workspace</Button>
            </div>
          ) : (
            <form onSubmit={pay} className="flex h-full flex-col">
              <h2 className="text-[15px] font-medium">Pay with</h2>
              <div role="radiogroup" aria-label="Payment method" className="mt-3 grid grid-cols-3 gap-2">
                {([["card", "Card"], ["upi", "UPI"], ["paypal", "PayPal"]] as const).map(([m, label]) => (
                  <button key={m} type="button" role="radio" aria-checked={method === m} onClick={() => setMethod(m)}
                    className={cn("flex h-14 flex-col items-start justify-center gap-0.5 rounded-lg border px-3 text-left text-[13px] transition-colors", method === m ? "border-foreground/50 ring-1 ring-foreground/20" : "border-border hover:bg-muted/50")}>
                    {m === "card" ? <CardIcon className="size-3.5" /> : <span className="text-[10px] font-bold tracking-wide text-muted-foreground">{m === "upi" ? "UPI" : "PP"}</span>}
                    {label}
                  </button>
                ))}
              </div>

              {state === "loading" ? (
                <div aria-busy="true" className="mt-6 space-y-3"><Skeleton className="h-9 w-full" /><Skeleton className="h-9 w-full" /><Skeleton className="h-9 w-full" /></div>
              ) : method === "card" ? (
                <div className="mt-6 space-y-3">
                  <Field label="Card number" id="cc-num"><input id="cc-num" inputMode="numeric" autoComplete="cc-number" defaultValue="4000 0000 0000 0002" className={cn(input, phase === "declined" && "border-destructive")} aria-invalid={phase === "declined" || undefined} /></Field>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Expiry" id="cc-exp"><input id="cc-exp" autoComplete="cc-exp" defaultValue="08 / 28" className={input} /></Field>
                    <Field label="CVC" id="cc-cvc"><input id="cc-cvc" autoComplete="cc-csc" defaultValue="123" className={input} /></Field>
                  </div>
                  <Field label="Country" id="cc-country">
                    <select id="cc-country" defaultValue="IN" className={input}><option value="IN">India</option><option value="US">United States</option><option value="DE">Germany</option></select>
                  </Field>
                </div>
              ) : (
                <p className="mt-6 rounded-lg border border-dashed border-border p-4 text-[13px] text-muted-foreground">
                  {method === "upi" ? "You'll approve the payment in your UPI app after pressing Pay." : "You'll sign in to PayPal in a new window after pressing Pay."}
                </p>
              )}

              {phase === "declined" && (
                <p role="alert" data-tone="clay" className="cw-tone-soft mt-4 flex items-start gap-2 rounded-lg border px-3 py-2.5 text-[13px]">
                  <AlertIcon className="mt-0.5 size-4 shrink-0" />The bank declined this card for insufficient funds. Try another card, or UPI.
                </p>
              )}

              <Button type="submit" size="lg" className="mt-6 w-full" disabled={state === "loading" || phase === "paying"}>
                {phase === "paying" ? <><Spinner />Paying</> : <>Pay<Money value={total} /></>}
              </Button>
              <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted-foreground"><LockIcon className="size-3.5" />Encrypted. We never see your full card number.</p>
            </form>
          )}
        </section>
      </div>
    </div>
  )
}

const input = "h-9 w-full rounded-md border border-input bg-background px-3 text-[13.5px] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return <div className="space-y-1.5"><label htmlFor={id} className="text-[13px] font-medium">{label}</label>{children}</div>
}

function Line({ label, value, muted }: { label: React.ReactNode; value: React.ReactNode; muted?: boolean }) {
  return <div className={cn("flex justify-between", muted && "text-muted-foreground")}><dt>{label}</dt><dd className="tabular-nums">{value}</dd></div>
}

export default function CheckoutBlock() {
  return <Checkout state={usePreviewState()} />
}
