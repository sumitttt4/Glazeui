import * as React from "react"
import { Link } from "react-router-dom"
import { HugeiconsIcon } from "@hugeicons/react"
import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons"

import { cn } from "@/lib/utils"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { CopySnippet } from "@/components/ui/copy-snippet"
import { Input } from "@/components/ui/input"
import catalog from "@/site/catalog.generated.json"
import { addCommand, GitHubButton, mcpCommand } from "@/site/github"
import "./home.css"

/** Where "Get early access" goes once a checkout exists (Polar, Dodo…): set VITE_PRO_CHECKOUT_URL at build time. */
const CHECKOUT = import.meta.env.VITE_PRO_CHECKOUT_URL as string | undefined

/** Prices are shown in rupees to visitors whose clock or language says India. */
function useIndia() {
  return React.useMemo(() => {
    try {
      const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
      return zone === "Asia/Kolkata" || zone === "Asia/Calcutta" || navigator.languages.some((l) => /-IN$/i.test(l))
    } catch {
      return false
    }
  }, [])
}

const LAYERS: { layer: string; free: string; pro: string }[] = [
  { layer: "Core components", free: `All ${catalog.length}, forever`, pro: "Included" },
  { layer: "Finishes and light studies", free: "Solid, Glass, Frost, Aurora · 5 studies", pro: "Included" },
  { layer: "Animated icons", free: "Every one", pro: "Included" },
  { layer: "Optical microinteractions", free: "5 signature pieces", pro: "15 more: dials, docks, refractive cards" },
  { layer: "Production blocks", free: "3 with a free account", pro: "100, each with loading, empty and error states" },
  { layer: "Starter apps", free: "—", pro: "AI Agent App, SaaS Starter, Dev Docs" },
  { layer: "Private registry and MCP", free: "Public registry and MCP", pro: "Token-authenticated, Pro items included" },
]


const BATCH_ONE = [
  { n: 10, title: "AI and agent workspaces", note: "Chat with tools, run timelines, approvals, model compare, voice sessions." },
  { n: 8, title: "Marketing and bento", note: "Heroes, feature bentos, pricing, changelogs, lit by the light studies." },
  { n: 7, title: "Auth and billing", note: "Sign-in, onboarding, plans, invoices, usage meters and seat management." },
]

const FAQ = [
  {
    q: "Does anything free become paid?",
    a: "No. Every component, finish, light study and icon that is free today stays free and Apache 2.0 licensed. Pro adds new things on top: blocks, starter apps and the private registry.",
  },
  {
    q: "Is it really one payment?",
    a: "Yes. $49 once, and every Pro release is yours, including the batches still to come: the full 100 blocks and three starter apps as they ship.",
  },
  {
    q: "How do I install Pro blocks?",
    a: "With the same shadcn command line, from Glaze's private registry: add your token to components.json once, then install by name. The MCP server serves them to Cursor and Claude Code the same way.",
  },
  {
    q: "Can my team use one licence?",
    a: "Yes. One licence covers your team inside one company, on unlimited projects, personal or commercial. The code you install is yours to change.",
  },
  {
    q: "Why rupee pricing?",
    a: "Prices are set by purchasing power. Visitors from India see the rupee price; it is the same product.",
  },
]

function Waitlist({ className }: { className?: string }) {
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
      <p role="status" className={cn("flex items-center gap-2 text-sm font-medium", className)}>
        <HugeiconsIcon icon={CheckmarkCircle02Icon} size={18} />
        You are on the list. Your three free Pro blocks arrive with the first batch.
      </p>
    )
  }
  return (
    <form onSubmit={submit} className={cn("flex w-full max-w-md flex-col gap-2", className)}>
      <div className="flex gap-2">
        <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" aria-label="Email" className="h-10" />
        <Button type="submit" size="lg" variant="outline" disabled={state === "sending"}>
          {state === "sending" ? "Joining…" : "Unlock 3 free"}
        </Button>
      </div>
      <p className="text-muted-foreground text-xs" role={state === "error" ? "alert" : undefined}>
        {state === "error" ? "That did not go through. Check the address, or try again in a minute." : "Free account: three Pro blocks, no card. One email when a batch ships."}
      </p>
    </form>
  )
}

function Hero({ india }: { india: boolean }) {
  return (
    <section className="mx-auto max-w-[1400px] px-4 pt-16 sm:px-6 sm:pt-24 lg:px-8">
      <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end">
        <div>
          <p className="text-muted-foreground mb-6 text-sm">Glaze Pro · Early access</p>
          <h1 className="font-display text-[2.25rem] leading-[1.06] text-balance sm:text-[clamp(3rem,5.5vw,4.75rem)] sm:leading-[1.02] sm:tracking-[-0.045em]">
            Whole screens, already built.
          </h1>
          <p className="text-muted-foreground mt-5 max-w-xl text-base leading-[1.6] sm:text-[17px] text-pretty">
            Production blocks and starter apps in Glaze&rsquo;s materials: every state designed, installed with the command line you already use, served to your coding agent over MCP.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button size="lg" nativeButton={false} render={<a href={CHECKOUT ?? "#pricing"} />}>
              Get Pro, {india ? "₹1,999" : "$49"} once
            </Button>
            <Button size="lg" variant="outline" nativeButton={false} render={<a href="#join" />}>
              3 blocks free
            </Button>
          </div>
        </div>
        <div className="bg-card flex flex-col gap-4 rounded-2xl p-5">
          <p className="text-sm font-semibold">In the first batch</p>
          {BATCH_ONE.map((b) => (
            <div key={b.title} className="flex gap-3">
              <span className="bg-muted text-foreground grid size-9 shrink-0 place-items-center rounded-lg text-sm font-semibold tabular-nums">{b.n}</span>
              <div>
                <p className="text-sm font-medium">{b.title}</p>
                <p className="text-muted-foreground text-xs leading-relaxed">{b.note}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Compare() {
  return (
    <section className="home-section" aria-labelledby="compare-title">
      <div className="mb-12 max-w-[38rem]">
        <h2 id="compare-title" className="font-display text-[1.75rem] leading-[1.15] text-balance sm:text-[2.5rem] sm:leading-[1.1]">
          Free for every project. Pro for the ones you ship.
        </h2>
        <p className="text-muted-foreground mt-4 text-base leading-[1.6] sm:text-[17px]">The core stays open source. Pro is the finished product on top of it.</p>
      </div>
      <div className="bg-card overflow-x-auto rounded-[20px]">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-border border-b">
              <th className="px-5 py-4 font-medium text-muted-foreground">&nbsp;</th>
              <th className="px-5 py-4 font-semibold">Free</th>
              <th className="px-5 py-4 font-semibold">
                Pro
              </th>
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

function Pricing({ india }: { india: boolean }) {
  return (
    <section id="pricing" className="home-section scroll-mt-20" aria-labelledby="pricing-title">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start">
        <div className="max-w-[38rem]">
          <h2 id="pricing-title" className="font-display text-[1.75rem] leading-[1.15] text-balance sm:text-[2.5rem] sm:leading-[1.1]">
            One price. Pay once.
          </h2>
          <p className="text-muted-foreground mt-4 text-base leading-[1.6] sm:text-[17px]">No subscription. Every Pro release is included, the ones still to come too.</p>
        </div>
        <div className="bg-card flex flex-col gap-6 rounded-[20px] p-6 sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold">Glaze Pro</p>
              <p className="mt-3 font-display text-5xl tracking-[-0.03em]">{india ? "₹1,999" : "$49"}</p>
              <p className="text-muted-foreground mt-1 text-sm">Once, lifetime updates</p>
            </div>
            <Button size="lg" nativeButton={false} render={<a href={CHECKOUT ?? "#join"} />}>
              {CHECKOUT ? "Get Pro" : "Join early access"}
            </Button>
          </div>
          <ul className="grid gap-2.5 text-sm sm:grid-cols-2">
            {["Everything in the free core", "100 production blocks, as they ship", "3 starter apps (Next.js)", "15 more optical microinteractions", "Private registry and MCP token", "One licence for your team"].map((f) => (
              <Feature key={f}>{f}</Feature>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

function Feature({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2.5">
      <HugeiconsIcon icon={CheckmarkCircle02Icon} size={17} className="text-muted-foreground mt-px shrink-0" />
      {children}
    </li>
  )
}

function Agents() {
  return (
    <section className="home-section grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]" aria-labelledby="agents-title">
      <div>
        <h2 id="agents-title" className="font-display text-[1.75rem] leading-[1.15] text-balance sm:text-[2.5rem] sm:leading-[1.1]">
          Your agent installs it without guessing
        </h2>
        <p className="text-muted-foreground mt-4 max-w-md text-base leading-[1.6] sm:text-[17px]">
          One registry for people and agents. The MCP server lets Cursor and Claude Code search Glaze, read a component&rsquo;s source and install it by its real name.
        </p>
      </div>
      <div className="flex min-w-0 flex-col gap-3">
        <CopySnippet label="Claude Code" code={mcpCommand} />
        <CopySnippet label="Any component" code={addCommand("chat-window")} />
      </div>
    </section>
  )
}

function Join() {
  return (
    <section id="join" className="home-section scroll-mt-20" aria-labelledby="join-title">
      <div className="bg-card flex flex-col items-start gap-6 rounded-[28px] p-8 sm:p-12 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl">
          <h2 id="join-title" className="font-display text-[1.75rem] leading-[1.15] text-balance sm:text-[2.25rem]">
            Get three Pro blocks free
          </h2>
          <p className="text-muted-foreground mt-3 text-base leading-[1.6]">Leave an email. When the first batch ships you get three blocks of your choice.</p>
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
        <h2 id="faq-title" className="font-display text-[1.75rem] leading-[1.15] text-balance sm:text-[2.5rem] sm:leading-[1.1]">
          Questions
        </h2>
        <div className="mt-8">
          <GitHubButton />
        </div>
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
  const india = useIndia()
  React.useEffect(() => {
    const before = document.title
    document.title = "Glaze Pro: production blocks and starter apps"
    return () => {
      document.title = before
    }
  }, [])
  return (
    <div className="home">
      <Hero india={india} />
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <Compare />
        <Pricing india={india} />
        <Agents />
        <Join />
        <Questions />
      </div>
    </div>
  )
}
