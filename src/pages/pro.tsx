import * as React from "react"
import { Link } from "react-router-dom"
import { HugeiconsIcon } from "@hugeicons/react"
import { CheckmarkCircle02Icon, Cancel01Icon } from "@hugeicons/core-free-icons"

import { cn } from "@/lib/utils"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { CopySnippet } from "@/components/ui/copy-snippet"
import { Input } from "@/components/ui/input"
import { blocks } from "@/blocks"
import { AgentApprovals } from "@/blocks/pro/agent-approvals"
import { UsageMeters } from "@/blocks/pro/usage-meters"
import { TraceWaterfall } from "@/blocks/pro/trace-waterfall"
import catalog from "@/site/catalog.generated.json"
import { GitHubButton, mcpCommand } from "@/site/github"
import "./home.css"

/** Where "Get Glaze Pro" goes: the Polar checkout link, set as VITE_PRO_CHECKOUT_URL at build time. */
const CHECKOUT = import.meta.env.VITE_PRO_CHECKOUT_URL as string | undefined
const PRICE = "$49"

const PRO = blocks.filter((b) => b.pro)
const GROUPS: { title: string; note: string; category: string }[] = [
  { title: "AI and agents", note: "Runs, approvals, traces, evals, prompts, knowledge.", category: "Agents" },
  { title: "Marketing", note: "Pricing, features, changelog, FAQ, integrations.", category: "Marketing" },
  { title: "Auth and billing", note: "Sign-in, checkout, seats, usage, invites.", category: "Billing" },
]

const LAYERS: { layer: string; free: string; pro: string }[] = [
  { layer: "Core components", free: `All ${catalog.length}, forever`, pro: "Included" },
  { layer: "Finishes and light studies", free: "Solid, Glass, Frost, Aurora · 5 studies", pro: "Included" },
  { layer: "Animated icons", free: "Every one", pro: "Included" },
  { layer: "Production blocks", free: "3 with a free account", pro: `${PRO.length} today, each with loading, empty and error states; 100 planned` },
  { layer: "Starter apps", free: "—", pro: "Coming: AI Agent App, SaaS Starter, Dev Docs" },
  { layer: "Private registry and MCP", free: "Public registry and MCP", pro: "Licence key, Pro items included" },
]

const CAN = ["Use it in unlimited personal and client projects", "Ship it in commercial products", "Change the code however you like", "Share it with your team at one company"]
const CANNOT = ["Resell or give away the blocks as a kit, template or library", "Publish the Pro source in a public repo", "Share your key outside your company"]

const FAQ = [
  { q: "What is in it today?", a: `${PRO.length} blocks across agents, marketing, and auth and billing, each with its loading, empty and error states. New batches land as they are ready, on the way to 100 blocks and three starter apps. Every one is included in what you pay today.` },
  { q: "Does anything free become paid?", a: "No. Every component, finish, light study and icon that is free today stays free and Apache 2.0 licensed. Pro adds new things on top." },
  { q: "Is it really one payment?", a: `Yes. ${PRICE} once, and every Pro release after you buy is yours too.` },
  { q: "How do I install Pro blocks?", a: "With the shadcn command line, from Glaze's private registry: add your licence key to components.json once, then install by name. The MCP server serves Pro blocks to Cursor and Claude Code with the same key." },
  { q: "Can my team use one licence?", a: "Yes, everyone at one company, on unlimited projects. Agencies can use Pro in client work; the client gets the finished product, not the kit." },
  { q: "What if it isn't for me?", a: "Write within 14 days of buying for a full refund, no questions." },
]

/** Two-tone heading: the claim, then the detail in grey. */
function Heading({ id, lead, rest, as: Tag = "h2", className }: { id?: string; lead: string; rest?: string; as?: "h1" | "h2"; className?: string }) {
  return (
    <Tag id={id} className={cn("font-display text-balance", Tag === "h1" ? "text-[2.25rem] leading-[1.06] sm:text-[clamp(3rem,5vw,4.5rem)] sm:leading-[1.02] sm:tracking-[-0.045em]" : "text-[1.75rem] leading-[1.15] sm:text-[2.25rem] sm:leading-[1.12]", className)}>
      {lead}
      {rest && <span className="text-muted-foreground"> {rest}</span>}
    </Tag>
  )
}

/** A real block in a window, cut free of its page height. */
function Frame({ width, children, className }: { width: number; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("bg-background text-foreground overflow-hidden rounded-[20px] border border-border shadow-[0_40px_80px_-30px_rgb(0_0_0/.35)] [&>div]:!min-h-0", className)} style={{ width }}>
      {children}
    </div>
  )
}

/** The hero's picture: two real Pro blocks laid on a tilted plane, fading out at the edges. Not interactive. */
function Plane() {
  return (
    <div aria-hidden inert className="pointer-events-none relative hidden h-[360px] sm:block overflow-hidden select-none [mask-image:radial-gradient(70%_65%_at_50%_48%,#000_50%,transparent_100%)] sm:h-[460px] lg:h-[560px]">
      <div className="absolute top-1/2 left-1/2 origin-center sm:scale-[.55] lg:scale-[.62] xl:scale-[.7]">
        <div className="[transform:translate(-50%,-50%)_perspective(2400px)_rotateX(30deg)_rotateZ(-16deg)]" style={{ transformStyle: "preserve-3d" }}>
          <Frame width={1180} className="absolute -top-[300px] left-[200px] opacity-70"><UsageMeters /></Frame>
          <Frame width={1120} className="relative"><AgentApprovals /></Frame>
        </div>
      </div>
    </div>
  )
}

function Hero() {
  return (
    <section className="mx-auto max-w-[1400px] px-4 pt-12 sm:px-6 sm:pt-20 lg:px-8">
      <div className="grid items-center gap-x-10 gap-y-2 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="relative z-10">
          <p className="mb-6 flex items-center gap-2 text-sm">
            <span className="bg-foreground text-background rounded-md px-1.5 py-0.5 text-[11px] font-semibold">Pro</span>
            <span className="text-muted-foreground">Early access · {PRO.length} blocks so far</span>
          </p>
          <Heading as="h1" lead="Whole screens, already built." />
          <p className="text-muted-foreground mt-5 max-w-xl text-base leading-[1.6] text-pretty sm:text-[17px]">
            Production blocks in Glaze&rsquo;s materials, with <span className="text-foreground font-medium">loading, empty and error states</span> designed, not left for later. Installed with the shadcn CLI, served to your agent over MCP.
          </p>
          <p className="mt-8 flex items-baseline gap-3">
            <span className="font-display text-5xl tracking-[-0.03em]">{PRICE}</span>
            <span className="text-muted-foreground text-sm">once, every update included</span>
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button size="lg" nativeButton={false} render={<a href={CHECKOUT ?? "#join"} />}>
              {CHECKOUT ? `Get Glaze Pro ${PRICE}` : "Join early access"}
            </Button>
            <Button size="lg" variant="ghost" nativeButton={false} render={<Link to="/blocks?category=Pro" />}>
              Browse the blocks
            </Button>
          </div>
          <p className="text-muted-foreground mt-5 text-xs">One licence for your whole team · 14-day refund</p>
        </div>
        <Plane />
      </div>
    </section>
  )
}

const STATES = ["ready", "loading", "empty", "error"] as const
const STATE_NOTE: Record<(typeof STATES)[number], string> = {
  ready: "The run, its spans, and the slowest call named in words.",
  loading: "Skeletons in the shape of what is coming, so nothing jumps.",
  empty: "A queued run says so, and says what will appear.",
  error: "What failed, what didn't, and one thing to do about it.",
}

function States() {
  const [state, setState] = React.useState<(typeof STATES)[number]>("ready")
  return (
    <section className="home-section" aria-labelledby="states-title">
      <div className="grid items-end gap-6 lg:grid-cols-[minmax(0,1fr)_auto]">
        <Heading id="states-title" lead="Every state, designed." rest="The screens most kits skip are the ones your users see on a bad day." />
        <div role="tablist" aria-label="Block state" className="bg-muted flex w-fit gap-1 rounded-full p-1">
          {STATES.map((s) => (
            <button key={s} role="tab" aria-selected={state === s} onClick={() => setState(s)} className={cn("rounded-full px-3.5 py-1.5 text-sm capitalize transition-colors", state === s ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>
              {s}
            </button>
          ))}
        </div>
      </div>
      <p className="text-muted-foreground mt-4 text-sm" aria-live="polite">{STATE_NOTE[state]}</p>
      <div className="bg-muted/40 mt-6 overflow-hidden rounded-[24px] border border-border">
        <div className="min-h-[520px] overflow-x-auto [&>div]:!min-h-0 [&>div]:!bg-transparent">
          <TraceWaterfall state={state} />
        </div>
      </div>
    </section>
  )
}

function Inside() {
  return (
    <section id="inside" className="home-section scroll-mt-20" aria-labelledby="inside-title">
      <Heading id="inside-title" lead={`${PRO.length} blocks today.`} rest="New batches as they're ready, on the way to 100 and three starter apps." className="max-w-[46rem]" />
      <div className="mt-10 grid gap-x-8 gap-y-10 md:grid-cols-3">
        {GROUPS.map((g) => {
          const list = PRO.filter((b) => b.category === g.category)
          return (
            <div key={g.title}>
              <p className="flex items-baseline justify-between gap-3 border-b border-border pb-3">
                <span className="font-medium">{g.title}</span>
                <span className="text-muted-foreground text-sm tabular-nums">{list.length}</span>
              </p>
              <p className="text-muted-foreground mt-3 text-xs">{g.note}</p>
              <ul className="mt-3 space-y-0.5">
                {list.map((b) => (
                  <li key={b.name}>
                    <a href={`/view/${b.name}`} target="_blank" rel="noreferrer" className="hover:bg-muted -mx-2 flex items-center justify-between rounded-md px-2 py-1.5 text-sm transition-colors">
                      {b.title}
                      <span className="text-muted-foreground text-xs">{b.states?.length ?? 1} states</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </div>
      <div tabIndex={0} aria-label="Free and Pro compared" className="bg-card mt-14 overflow-x-auto rounded-[20px] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
        <table className="w-full min-w-[640px] text-left text-sm">
          <caption className="sr-only">Free and Pro compared</caption>
          <thead>
            <tr className="border-border border-b">
              <th className="text-muted-foreground px-5 py-4 font-medium"><span className="sr-only">Layer</span></th>
              <th className="px-5 py-4 font-semibold">Free</th>
              <th className="px-5 py-4 font-semibold">Pro</th>
            </tr>
          </thead>
          <tbody>
            {LAYERS.map((row) => (
              <tr key={row.layer} className="border-border border-b last:border-0">
                <th scope="row" className="px-5 py-4 font-medium">{row.layer}</th>
                <td className="text-muted-foreground px-5 py-4">{row.free}</td>
                <td className="px-5 py-4">{row.pro}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function Pricing() {
  return (
    <section id="pricing" className="home-section scroll-mt-20" aria-labelledby="pricing-title">
      <Heading id="pricing-title" lead="One price, pay once." rest="Everything in Pro, today and every batch after it." className="mx-auto max-w-[40rem] text-center" />
      <div className="mx-auto mt-12 grid max-w-4xl overflow-hidden rounded-[24px] ring-1 ring-border md:grid-cols-[1fr_1.1fr]">
        <div className="bg-card flex flex-col gap-6 p-6 sm:p-8">
          <div>
            <p className="text-sm font-semibold">Glaze Pro</p>
            <p className="text-muted-foreground text-sm">The free core, and the rest of the product.</p>
          </div>
          <p className="flex items-baseline gap-2">
            <span className="font-display text-5xl tracking-[-0.03em]">{PRICE}</span>
            <span className="text-muted-foreground text-sm">once</span>
          </p>
          <ul className="grid gap-2.5 text-sm">
            {[`${PRO.length} production blocks, every state`, "Every block and starter app still to come", "Private registry and MCP, with your key", "Unlimited personal and client projects", "Your whole team at one company"].map((f) => (
              <Line key={f} ok>{f}</Line>
            ))}
          </ul>
          <div className="mt-auto flex flex-col gap-2">
            <Button size="lg" className="w-full" nativeButton={false} render={<a href={CHECKOUT ?? "#join"} />}>
              {CHECKOUT ? `Get Glaze Pro ${PRICE}` : "Join early access"}
            </Button>
            <p className="text-muted-foreground text-center text-xs">14-day refund · Paid through Polar</p>
          </div>
        </div>
        <div className="bg-muted/40 flex flex-col gap-6 border-t border-border p-6 sm:p-8 md:border-t-0 md:border-l">
          <div>
            <p className="text-sm font-semibold">The licence, in plain words</p>
            <p className="text-muted-foreground text-sm">One licence per company. The code you install is yours to change.</p>
          </div>
          <ul className="grid gap-2.5 text-sm">{CAN.map((c) => <Line key={c} ok>{c}</Line>)}</ul>
          <ul className="grid gap-2.5 border-t border-border pt-5 text-sm">{CANNOT.map((c) => <Line key={c}>{c}</Line>)}</ul>
        </div>
      </div>
    </section>
  )
}

function Line({ ok, children }: { ok?: boolean; children: React.ReactNode }) {
  return (
    <li className={cn("flex items-start gap-2.5", !ok && "text-muted-foreground")}>
      <HugeiconsIcon icon={ok ? CheckmarkCircle02Icon : Cancel01Icon} size={16} className={cn("mt-0.5 shrink-0", ok ? "text-foreground" : "text-muted-foreground")} aria-hidden />
      <span>{!ok && <span className="sr-only">Not allowed: </span>}{children}</span>
    </li>
  )
}

function Agents() {
  return (
    <section className="home-section grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]" aria-labelledby="agents-title">
      <Heading id="agents-title" lead="Your agent installs it without guessing." rest="Cursor and Claude Code search, read and install Glaze over MCP, Pro blocks included once your key is set." />
      <div className="flex min-w-0 flex-col gap-3">
        <CopySnippet label="Claude Code" code={mcpCommand} />
        <CopySnippet label="A Pro block, with your key in components.json" code="npx shadcn@latest add @glaze-pro/agent-approvals" />
      </div>
    </section>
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
        You are on the list. Your three free Pro blocks come with the next batch.
      </p>
    )
  }
  return (
    <form onSubmit={submit} className="flex w-full max-w-sm flex-col gap-2">
      <div className="flex gap-2">
        <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" aria-label="Email" className="h-10" />
        <Button type="submit" size="lg" variant="outline" disabled={state === "sending"}>{state === "sending" ? "Joining…" : "Sign up free"}</Button>
      </div>
      {state === "error" && <p className="text-destructive text-xs" role="alert">That did not go through. Check the address, or try again in a minute.</p>}
    </form>
  )
}

function Join() {
  return (
    <section id="join" className="scroll-mt-20 pt-16" aria-labelledby="join-title">
      <div className="bg-card flex flex-col gap-5 rounded-2xl p-5 ring-1 ring-border sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h2 id="join-title" className="text-sm font-semibold">Not yet? Get 3 Pro blocks free.</h2>
          <p className="text-muted-foreground text-xs">Sign up and pick them from the next batch. No card.</p>
        </div>
        <Waitlist />
      </div>
    </section>
  )
}

function Questions() {
  return (
    <section className="home-section grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]" aria-labelledby="faq-title">
      <div>
        <Heading id="faq-title" lead="Fair questions." />
        <p className="text-muted-foreground mt-4 text-sm">Something else? Ask on GitHub.</p>
        <div className="mt-4"><GitHubButton /></div>
      </div>
      <Accordion className="min-w-0">
        {FAQ.map((item) => (
          <AccordionItem key={item.q} value={item.q}>
            <AccordionTrigger>{item.q}</AccordionTrigger>
            <AccordionContent>{item.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  )
}

export default function Pro() {
  React.useEffect(() => {
    const before = document.title
    document.title = "Glaze Pro: production blocks with every state"
    return () => {
      document.title = before
    }
  }, [])
  return (
    <div className="home">
      <Hero />
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <States />
        <Inside />
        <Pricing />
        <Join />
        <Agents />
        <Questions />
      </div>
    </div>
  )
}
