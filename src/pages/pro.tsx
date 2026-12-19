import * as React from "react"
import { Link } from "react-router-dom"
import { HugeiconsIcon } from "@hugeicons/react"
import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import "./home.css"

const PLANNED = [
  { title: "Production blocks", body: "Agent runs, approvals, traces and evals; checkout, seats and usage; revenue, orders and payouts. Each with its loading, empty and error states." },
  { title: "Starter apps", body: "Whole apps to start from, wired together from the same blocks." },
  { title: "A private registry", body: "Install any Pro block with the shadcn CLI or over MCP, with your licence key." },
]

/** Glaze Pro is not on sale yet: what is coming, and a list to hear when it opens. */
export default function Pro() {
  React.useEffect(() => {
    const before = document.title
    document.title = "Glaze Pro: coming soon"
    return () => {
      document.title = before
    }
  }, [])
  return (
    <div className="home">
      <section className="mx-auto max-w-3xl px-4 pt-20 pb-24 sm:px-6 sm:pt-28">
        <p className="text-muted-foreground inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs">
          <span aria-hidden className="size-1.5 rounded-full bg-primary" />
          Coming soon
        </p>
        <h1 className="font-display mt-6 text-[2.25rem] leading-[1.08] text-balance sm:text-[3.5rem] sm:leading-[1.02] sm:tracking-[-0.04em]">
          Glaze Pro is on its way.
        </h1>
        <p className="text-muted-foreground mt-5 max-w-xl text-base leading-[1.6] text-pretty sm:text-[17px]">
          Whole screens built on the free components, for one payment. The free core stays free for good.
        </p>

        <div className="mt-10">
          <Waitlist />
        </div>

        <ul className="mt-16 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-3">
          {PLANNED.map((item) => (
            <li key={item.title} className="bg-card p-5">
              <h2 className="text-sm font-semibold">{item.title}</h2>
              <p className="text-muted-foreground mt-2 text-[13px] leading-relaxed">{item.body}</p>
            </li>
          ))}
        </ul>

        <p className="text-muted-foreground mt-10 text-sm">
          Until then, everything free is ready to use.{" "}
          <Link to="/components" className="text-foreground underline underline-offset-4">Browse the components</Link>.
        </p>
      </section>
    </div>
  )
}

function Waitlist() {
  const [email, setEmail] = React.useState("")
  const [state, setState] = React.useState<"idle" | "sending" | "done" | "error">("idle")
  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setState("sending")
    try {
      const res = await fetch("/api/waitlist", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, source: "pro" }) })
      setState(res.ok ? "done" : "error")
    } catch {
      setState("error")
    }
  }
  if (state === "done") {
    return (
      <p role="status" className="flex items-center gap-2 text-sm font-medium">
        <HugeiconsIcon icon={CheckmarkCircle02Icon} size={18} aria-hidden />
        You are on the list. We will write once, when Pro opens.
      </p>
    )
  }
  return (
    <form id="join" onSubmit={submit} className="flex w-full max-w-md flex-col gap-2">
      <div className="flex gap-2">
        <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" aria-label="Email" className="h-10" />
        <Button type="submit" size="lg" disabled={state === "sending"}>{state === "sending" ? "Joining…" : "Tell me when it opens"}</Button>
      </div>
      {state === "error" && <p className="text-destructive text-xs" role="alert">That did not go through. Check the address, or try again in a minute.</p>}
    </form>
  )
}
