import * as React from "react"
import { Link } from "react-router-dom"
import { HugeiconsIcon } from "@hugeicons/react"
import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons"

import { cn } from "@/lib/utils"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { CopySnippet } from "@/components/ui/copy-snippet"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import catalog from "@/site/catalog.generated.json"
import { addCommand, GitHubButton, mcpCommand } from "@/site/github"
import { PreviewTile, StudyTile } from "@/site/preview-tile"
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
    <form onSubmit={submit} className={cn("flex w-full max-w-sm flex-col gap-2", className)}>
      <div className="flex gap-2">
        <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" aria-label="Email" className="h-10" />
        <Button type="submit" size="lg" variant="outline" disabled={state === "sending"}>
          {state === "sending" ? "Joining…" : "Sign up free"}
        </Button>
      </div>
      {state === "error" && (
        <p className="text-destructive text-xs" role="alert">
          That did not go through. Check the address, or try again in a minute.
        </p>
      )}
    </form>
  )
}

/** Two-tone heading: the claim, then the detail in grey. */
function Heading({ id, lead, rest, as: Tag = "h2" }: { id?: string; lead: string; rest?: string; as?: "h1" | "h2" }) {
  return (
    <Tag id={id} className={cn("font-display text-balance", Tag === "h1" ? "text-[2.25rem] leading-[1.06] sm:text-[clamp(3rem,5vw,4.5rem)] sm:leading-[1.02] sm:tracking-[-0.045em]" : "text-[1.75rem] leading-[1.15] sm:text-[2.25rem] sm:leading-[1.12]")}>
      {lead}
      {rest && <span className="text-muted-foreground"> {rest}</span>}
    </Tag>
  )
}

/* A tilted wall of previews: neutral component cards, with the light studies as the only colour. */
function MiniChat() {
  return (
    <div className="flex h-full flex-col justify-end gap-2 p-3 text-[11px]">
      <span className="bg-muted self-end rounded-xl rounded-br-sm px-2.5 py-1.5">Plan a launch for Friday</span>
      <span className="text-muted-foreground self-start">Drafting three steps…</span>
      <span className="bg-muted h-2 w-3/4 rounded-full" />
      <span className="bg-muted h-2 w-1/2 rounded-full" />
    </div>
  )
}
function MiniToggles() {
  return (
    <div className="flex h-full flex-col justify-center gap-2.5 p-3 text-[11px] font-medium">
      {["Streaming", "Tool approval", "Voice"].map((label, i) => (
        <span key={label} className="flex items-center justify-between gap-2">
          {label}
          <Switch size="sm" defaultChecked={i !== 1} tabIndex={-1} aria-hidden />
        </span>
      ))}
    </div>
  )
}
function MiniChart() {
  const bars = [30, 52, 40, 68, 48, 82, 60, 74]
  return (
    <div className="flex h-full items-end gap-1 p-3">
      {bars.map((h, i) => (
        <span key={i} className={cn("flex-1 rounded-t-[3px]", i === 5 ? "bg-primary" : "bg-foreground/15")} style={{ height: `${h}%` }} />
      ))}
    </div>
  )
}

function Wall() {
  const tile = "h-36"
  return (
    <div aria-hidden className="pointer-events-none relative h-[440px] overflow-hidden [mask-image:radial-gradient(75%_70%_at_50%_45%,#000_55%,transparent_100%)] lg:h-[520px]">
      <div className="absolute top-1/2 left-1/2 grid w-[820px] grid-cols-4 gap-3 [transform:translate(-50%,-50%)_perspective(1800px)_rotateX(24deg)_rotateZ(-14deg)]">
        <PreviewTile title="Run timeline" tier="Pro" className={tile}><MiniChat /></PreviewTile>
        <StudyTile slug="diya" tier="Free" className={tile} />
        <PreviewTile title="Usage" tier="Pro" className={tile}><MiniChart /></PreviewTile>
        <PreviewTile title="Settings" tier="Pro" className={tile}><MiniToggles /></PreviewTile>
        <PreviewTile title="Settings" tier="Pro" className={tile}><MiniToggles /></PreviewTile>
        <PreviewTile title="Agent chat" tier="Pro" className={tile}><MiniChat /></PreviewTile>
        <StudyTile slug="kolam" tier="Free" className={tile} />
        <PreviewTile title="Billing" tier="Pro" className={tile}><MiniChart /></PreviewTile>
        <PreviewTile title="Usage" tier="Pro" className={tile}><MiniChart /></PreviewTile>
        <PreviewTile title="Approvals" tier="Pro" className={tile}><MiniToggles /></PreviewTile>
        <PreviewTile title="Inbox" tier="Pro" className={tile}><MiniChat /></PreviewTile>
        <StudyTile slug="genda" tier="Free" className={tile} />
      </div>
    </div>
  )
}

function Hero({ india }: { india: boolean }) {
  const price = india ? "₹1,999" : "$49"
  return (
    <section className="mx-auto max-w-[1400px] px-4 pt-12 sm:px-6 sm:pt-20 lg:px-8">
      <div className="grid items-center gap-x-10 gap-y-4 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        <div className="relative z-10">
          <p className="mb-6 flex items-center gap-2 text-sm">
            <span className="bg-primary text-primary-foreground rounded-md px-1.5 py-0.5 text-[11px] font-semibold">Pro</span>
            <span className="text-muted-foreground">Early access</span>
          </p>
          <Heading as="h1" lead="Whole screens, already built." />
          <p className="text-muted-foreground mt-5 max-w-xl text-base leading-[1.6] sm:text-[17px] text-pretty">
            <span className="text-foreground font-medium">100 production blocks</span> and <span className="text-foreground font-medium">3 starter apps</span> in Glaze&rsquo;s materials, every state designed. Installed with the shadcn CLI, served to your agent over MCP.
          </p>
          <p className="mt-8 flex items-baseline gap-3">
            <span className="font-display text-5xl tracking-[-0.03em]">{price}</span>
            <span className="text-muted-foreground text-sm">once, every update included</span>
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button size="lg" nativeButton={false} render={<a href={CHECKOUT ?? "#join"} />}>
              Get Glaze Pro {price}
            </Button>
            <Button size="lg" variant="ghost" nativeButton={false} render={<a href="#inside" />}>
              See what is inside
            </Button>
          </div>
          <p className="text-muted-foreground mt-5 text-xs">One licence for you or your whole team · 14-day refund</p>
        </div>
        <Wall />
      </div>
    </section>
  )
}

function Compare() {
  return (
    <section id="inside" className="home-section scroll-mt-20" aria-labelledby="compare-title">
      <div className="mb-12 max-w-[44rem]">
        <Heading id="compare-title" lead="Free for every project." rest="Pro for the ones you ship." />
        <div className="mt-10 grid gap-3 sm:grid-cols-3">
          {BATCH_ONE.map((b) => (
            <div key={b.title} className="flex gap-3">
              <span className="bg-muted grid size-9 shrink-0 place-items-center rounded-lg text-sm font-semibold tabular-nums">{b.n}</span>
              <div>
                <p className="text-sm font-medium">{b.title}</p>
                <p className="text-muted-foreground text-xs leading-relaxed">{b.note}</p>
              </div>
            </div>
          ))}
        </div>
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
  const price = india ? "₹1,999" : "$49"
  return (
    <section id="pricing" className="home-section scroll-mt-20" aria-labelledby="pricing-title">
      <div className="mb-12 max-w-[44rem]">
        <Heading id="pricing-title" lead="One price, pay once." rest={`Everything in Pro, today and every batch after it, for ${price}.`} />
      </div>
      <div className="relative mx-auto max-w-2xl">
        <span className="bg-primary text-primary-foreground absolute -top-3 left-1/2 z-10 -translate-x-1/2 rounded-full px-3 py-1 text-[11px] font-semibold">The full kit</span>
        <div className="bg-card flex flex-col gap-6 rounded-[24px] p-6 ring-1 ring-border sm:p-8">
          <div>
            <p className="text-sm font-semibold">Glaze Pro</p>
            <p className="text-muted-foreground text-sm">Everything in the free core, and the rest of the product.</p>
          </div>
          <p className="flex items-baseline gap-2">
            <span className="font-display text-5xl tracking-[-0.03em]">{price}</span>
            <span className="text-muted-foreground text-sm">lifetime</span>
          </p>
          <div className="flex flex-col gap-2">
            <Button size="lg" className="w-full" nativeButton={false} render={<a href={CHECKOUT ?? "#join"} />}>
              {CHECKOUT ? `Get Glaze Pro ${price}` : "Join early access"}
            </Button>
            <p className="text-muted-foreground text-center text-xs">One payment, every update for life · 14-day refund</p>
          </div>
          <div>
            <p className="text-muted-foreground mb-2.5 text-xs">See it live</p>
            <div className="grid grid-cols-3 gap-2">
              <StudyTile slug="diya" className="h-28" />
              <StudyTile slug="mor" className="h-28" />
              <StudyTile slug="bawdi" className="h-28" />
            </div>
          </div>
          <ul className="border-border grid gap-2.5 border-t pt-6 text-sm sm:grid-cols-2">
            {["Everything in the free core", "100 production blocks, as they ship", "3 starter apps (Next.js)", "15 more optical microinteractions", "Private registry and MCP token", "One licence for your team", "Unlimited personal and client projects", "Every Pro release after you buy"].map((f) => (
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
      <HugeiconsIcon icon={CheckmarkCircle02Icon} size={17} className="mt-px shrink-0 text-emerald-500" />
      {children}
    </li>
  )
}

function Agents() {
  return (
    <section className="home-section grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]" aria-labelledby="agents-title">
      <div>
        <Heading id="agents-title" lead="Your agent installs it without guessing." rest="Cursor and Claude Code search, read and install Glaze over MCP." />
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
    <section id="join" className="scroll-mt-20 pt-16" aria-labelledby="join-title">
      <div className="bg-card flex flex-col gap-5 rounded-2xl p-5 ring-1 ring-border sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h2 id="join-title" className="text-sm font-semibold">Sign up and get 3 Pro blocks on us.</h2>
          <p className="text-muted-foreground text-xs">Pick them when the first batch ships. No card.</p>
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
        <Join />
        <Agents />
        <Questions />
      </div>
    </div>
  )
}
