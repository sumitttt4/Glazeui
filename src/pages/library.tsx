import * as React from "react"
import { Link } from "react-router-dom"
import { HugeiconsIcon } from "@hugeicons/react"
import { AiChat02Icon, DashboardSquare01Icon, LayoutGridIcon, MagicWand01Icon } from "@hugeicons/core-free-icons"

import { cn } from "@/lib/utils"
import {
  animatedIcons,
  dashboardIcons,
  type AnimatedIconProps,
  ArrowRightIcon,
  BellIcon,
  LockIcon,
  MailIcon,
  type AnimatedIconName,
} from "@/components/ui/animated-icons"
import { AudioWaveform, useSimulatedLevels } from "@/components/ui/audio-waveform"
import { Button } from "@/components/ui/button"
import { ChatWindow } from "@/components/ui/chat-window"
import { CopySnippet } from "@/components/ui/copy-snippet"
import { Input } from "@/components/ui/input"
import { MaterialPicker, MATERIALS, type Material } from "@/components/ui/material-picker"
import { ModelPicker } from "@/components/ui/model-picker"
import { PalettePicker } from "@/components/ui/palette-picker"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Switch } from "@/components/ui/switch"
import { TokenCounter } from "@/components/ui/token-counter"
import { VoiceOrb } from "@/components/ui/voice-orb"
import { DEMO_MODELS, demoRespond } from "@/lib/demo-ai"
import { ACCENT_KEY, applyAccent } from "@/site/accent"
import catalog from "@/site/catalog.generated.json"
import { blockCount } from "@/site/pages"
import { useMaterial } from "@/site/material"
import { ShaderStage } from "@/site/shader-stage"
import { addCommand, GitHubButton, mcpCommand, REPO_URL } from "@/site/github"
import { LIGHT_STAGES, stageAccent, type LightStage } from "@/studies/light/stages"
import "./home.css"

const count = (category: string) => catalog.filter((e) => e.category === category).length

function SectionHead({ title, body, aside }: { title: React.ReactNode; body?: string; aside?: React.ReactNode }) {
  return (
    <div className="mb-12 flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
      <div className="max-w-[38rem]">
        <h2 className="font-display text-[1.75rem] leading-[1.15] text-balance sm:text-[2.5rem] sm:leading-[1.1]">{title}</h2>
        {body && <p className="text-muted-foreground mt-4 text-base leading-[1.6] sm:text-[17px] text-pretty">{body}</p>}
      </div>
      {aside}
    </div>
  )
}

/* ---- Hero showcase: real components on a glass stage ---------------------------------- */

function VoiceCard() {
  const levels = useSimulatedLevels(true, 28)
  const level = levels.reduce((a, b) => a + b, 0) / levels.length
  return (
    <div className="bg-card flex flex-1 flex-col items-center justify-center gap-5 rounded-2xl p-6">
      <VoiceOrb state="listening" level={level * 1.6} size={72} />
      <AudioWaveform levels={levels} height={28} className="w-full" />
      <p className="text-muted-foreground text-center text-xs leading-relaxed">
        “Book a table for two<span className="text-foreground"> at eight tonight…</span>”
      </p>
    </div>
  )
}

function SettingsCard() {
  const [on, setOn] = React.useState({ mail: true, push: false, secure: true })
  const rows: { key: keyof typeof on; label: string; Icon: (typeof animatedIcons)[AnimatedIconName] }[] = [
    { key: "mail", label: "Email digest", Icon: MailIcon },
    { key: "push", label: "Push alerts", Icon: BellIcon },
    { key: "secure", label: "Two-step sign in", Icon: LockIcon },
  ]
  return (
    <div className="bg-card flex flex-col gap-1 rounded-2xl p-2">
      {rows.map(({ key, label, Icon }) => (
        <label key={key} className="hover:bg-accent flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors">
          <span className="bg-muted text-muted-foreground grid size-8 place-items-center rounded-lg">
            <Icon size={17} />
          </span>
          <span className="flex-1">{label}</span>
          <Switch checked={on[key]} onCheckedChange={(v) => setOn((s) => ({ ...s, [key]: v }))} />
        </label>
      ))}
    </div>
  )
}

function SignInCard() {
  return (
    <form className="bg-card flex flex-col gap-3 rounded-2xl p-5" onSubmit={(e) => e.preventDefault()}>
      <div>
        <p className="text-sm font-semibold">Create your workspace</p>
        <p className="text-muted-foreground mt-1 text-xs">Free forever. No card needed.</p>
      </div>
      <Input placeholder="you@company.com" aria-label="Work email" />
      <Button type="submit" className="w-full">
        Continue
      </Button>
    </form>
  )
}

function UsageCard() {
  const [model, setModel] = React.useState("aurora-pro")
  const bars = [38, 52, 44, 68, 57, 80, 72, 90, 64, 76, 85, 70]
  return (
    <div className="bg-card flex flex-1 flex-col justify-between gap-4 rounded-2xl p-4">
      <div className="flex items-center justify-between gap-2">
        <ModelPicker models={DEMO_MODELS} value={model} onValueChange={setModel} className="-ml-1" />
        <TokenCounter used={142_000} limit={200_000} costPerMillion={3} parts={[{ label: "Files", tokens: 60_000 }, { label: "Conversation", tokens: 82_000 }]} />
      </div>
      <div className="flex h-24 items-end gap-1.5">
        {bars.map((h, i) => (
          <span key={i} className="hero-bar bg-primary dark:bg-[var(--celadon)] flex-1 rounded-t-[4px]" style={{ height: `${h}%`, animationDelay: `${i * 40}ms`, opacity: 0.35 + (h / 100) * 0.65 }} />
        ))}
      </div>
      <div className="text-muted-foreground flex justify-between text-[11px]">
        <span>Requests this week</span>
        <span className="text-foreground font-medium">+18.2%</span>
      </div>
    </div>
  )
}

type Stage = Material | LightStage["slug"]

/**
 * The four finishes, then the five light studies, in one row of tabs. A study puts its own light
 * behind the components (Glass finish, accent tinted to match) instead of the shader backdrop.
 */
function StagePicker({ value, onValueChange }: { value: Stage; onValueChange: (value: Stage) => void }) {
  const all: { value: Stage; label: string; note: string; swatch: React.ReactNode }[] = [
    ...MATERIALS.map((m) => ({ value: m.value as Stage, label: m.label, note: m.note, swatch: <MaterialSwatch material={m.value} /> })),
    ...LIGHT_STAGES.map((s) => ({
      value: s.slug as Stage,
      label: s.name,
      note: `Light study: ${s.note}`,
      swatch: <span aria-hidden className="size-2.5 shrink-0 rounded-full ring-1 ring-black/10" style={{ background: s.swatch }} />,
    })),
  ]
  const tab = (item: (typeof all)[number]) => {
    const checked = item.value === value
    return (
      <button
        key={item.value}
        type="button"
        role="radio"
        aria-checked={checked}
        data-value={item.value}
        tabIndex={checked ? 0 : -1}
        title={item.note}
        onClick={() => onValueChange(item.value)}
        className={cn(
          "text-muted-foreground hover:text-foreground flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs transition-[background-color,color,box-shadow] outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]",
          checked && "bg-card text-foreground shadow-[0_1px_2px_oklch(0_0_0/12%),0_0_0_1px_var(--border)]"
        )}
      >
        {item.swatch}
        {item.label}
      </button>
    )
  }
  return (
    <div
      role="radiogroup"
      aria-label="Finish or light study"
      className="no-scrollbar bg-muted inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-full p-1"
      onKeyDown={(event) => {
        const index = all.findIndex((item) => item.value === value)
        const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0
        if (!step) return
        event.preventDefault()
        const next = all[(index + step + all.length) % all.length]
        onValueChange(next.value)
        event.currentTarget.querySelector<HTMLElement>(`[data-value="${next.value}"]`)?.focus()
      }}
    >
      {all.slice(0, MATERIALS.length).map(tab)}
      <span aria-hidden className="bg-border mx-1 h-4 w-px shrink-0" />
      {all.slice(MATERIALS.length).map(tab)}
    </div>
  )
}

/** The material's own swatch, as the picker in the header draws it. */
function MaterialSwatch({ material }: { material: Material }) {
  const swatch: Record<Material, string> = {
    solid: "bg-[var(--primary)]",
    glass: "bg-[linear-gradient(135deg,oklch(1_0_0/70%),oklch(0.6_0.02_265/40%))]",
    frost: "bg-[linear-gradient(135deg,oklch(0.8_0.15_200/80%),oklch(0.75_0.17_330/70%))]",
    aurora: "bg-[conic-gradient(from_0deg,oklch(0.72_0.17_265),oklch(0.8_0.14_200),oklch(0.78_0.15_340),oklch(0.72_0.17_265))] animate-[spin_6s_linear_infinite]",
  }
  return <span aria-hidden className={cn("size-2.5 shrink-0 rounded-full ring-1 ring-black/10", swatch[material])} />
}

function HeroShowcase() {
  const { material } = useMaterial()
  // Diya leads: one warm flame on obsidian is the screenshot people should know Glaze by.
  const [stage, setStage] = React.useState<Stage>(material === "solid" ? "diya" : material)
  const study = LIGHT_STAGES.find((s) => s.slug === stage)
  const content = (
    <div className="grid gap-3 sm:gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)_minmax(0,1fr)]">
      <ChatWindow
        respond={demoRespond}
        className="h-[500px] max-w-none"
        greeting="What are we building?"
        suggestions={[
          { title: "Explain glass materials", icon: MagicWand01Icon },
          { title: "Write a follow-up email", icon: AiChat02Icon },
        ]}
      />
      <div className="flex flex-col gap-3 sm:gap-4">
        <VoiceCard />
        <SettingsCard />
      </div>
      <div className="flex flex-col gap-3 sm:gap-4 max-lg:hidden">
        <SignInCard />
        <UsageCard />
      </div>
    </div>
  )
  return (
    <div className="relative">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground text-sm">Live components. Try a finish, or a light study.</p>
        <StagePicker value={stage} onValueChange={setStage} />
      </div>
      {study ? (
        <div className={cn("hero-stage relative isolate overflow-hidden rounded-[28px]", study.dark && "dark")}>
          <div aria-hidden className="absolute inset-0 -z-10">
            <study.Art still className="size-full" />
          </div>
          <div data-material="glass" style={stageAccent(study)} className="p-3 text-foreground sm:p-5">
            {content}
          </div>
        </div>
      ) : (
        <ShaderStage material={stage as Material} palette="hero" animate className="hero-stage rounded-[28px] p-3 sm:p-5">
          {content}
        </ShaderStage>
      )}
    </div>
  )
}

/* ---- Sections --------------------------------------------------------------------------- */

function MaterialsSection() {
  const { material, setMaterial } = useMaterial()
  const [accent, setAccent] = React.useState(() => {
    try {
      return localStorage.getItem(ACCENT_KEY) ?? ""
    } catch {
      return ""
    }
  })
  function changeAccent(value: string) {
    setAccent(value)
    applyAccent(value)
    try {
      localStorage.setItem(ACCENT_KEY, value)
    } catch {
      /* this visit only */
    }
  }
  return (
    <section className="home-section" aria-labelledby="materials-title">
      <SectionHead
        title={<span id="materials-title">One component, four finishes</span>}
        body="Every component ships in four finishes. Switch the whole site, or set one attribute on any element and only that part changes."
        aside={
          <Popover>
            <PopoverTrigger render={<Button variant="outline" />}>
              <span className="size-3.5 rounded-full ring-1 ring-black/10" style={{ background: accent || "var(--primary)" }} />
              Accent color
            </PopoverTrigger>
            <PopoverContent align="end" className="w-[min(92vw,460px)] p-0">
              <PalettePicker label="Accent color" value={accent} onValueChange={changeAccent} />
            </PopoverContent>
          </Popover>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {MATERIALS.map((m) => (
          <figure key={m.value} className="flex min-w-0 flex-col gap-3">
            <ShaderStage material={m.value} backdrop={m.value === "glass" ? "dither" : "mesh"} animate={m.value === "glass"} shader={m.value !== "solid"} className={cn("grid min-h-72 place-items-center rounded-[20px] p-6 ring-1 ring-border", m.value === material && "ring-2 ring-primary")}>
              <div className="bg-card flex w-full max-w-[240px] flex-col gap-3 rounded-xl p-4">
                <div>
                  <p className="text-sm font-semibold">Join the beta</p>
                  <p className="text-muted-foreground text-xs">Early access</p>
                </div>
                <Input aria-label={`Email, ${m.label}`} placeholder="you@example.com" className="h-8 text-xs" />
                <Button size="sm">Request access</Button>
              </div>
            </ShaderStage>
            <figcaption className="flex items-center justify-between gap-3">
              <span>
                <span className="block text-sm font-semibold">{m.label}</span>
                <span className="text-muted-foreground text-xs">{m.note}</span>
              </span>
              <Button size="sm" variant={m.value === material ? "default" : "outline"} aria-pressed={m.value === material} onClick={() => setMaterial(m.value)}>
                {m.value === material ? "In use" : "Use"}
              </Button>
            </figcaption>
          </figure>
        ))}
      </div>
      <p className="text-muted-foreground mt-8 text-sm">
        In code: <code className="bg-muted text-foreground rounded-md px-1.5 py-0.5 font-mono text-[13px]">{`<html data-material="${material}">`}</code>, or the same attribute on any element.
      </p>
    </section>
  )
}

const CATEGORIES = [
  { title: "UI components", note: "Buttons, forms, overlays, data, navigation: the full shadcn/ui set, refined.", href: "/components", n: count("Components"), icon: LayoutGridIcon },
  { title: "AI & voice", note: "Chat window, model picker, token counter, live transcription, voice orb and more.", href: "/components?filter=AI+%26+Voice&component=chat-window", n: count("AI & Voice"), icon: AiChat02Icon },
  { title: "Animated icons", note: "Hugeicons that move like what they stand for. Animate any of 4,000+.", href: "/components?filter=Icons&component=animated-icons", n: Object.keys(animatedIcons).length + Object.keys(dashboardIcons).length, icon: MagicWand01Icon },
  { title: "Blocks", note: "Dashboards, sign-in pages and sidebars, ready to drop in.", href: "/blocks", n: blockCount, icon: DashboardSquare01Icon },
]

function CategoriesSection() {
  return (
    <section className="home-section" aria-labelledby="everything-title">
      <SectionHead title={<span id="everything-title">Stop collecting libraries</span>} body="Interface, AI and motion, designed together: one spacing scale, one type system, one set of colors and materials." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CATEGORIES.map((c) => (
          <Link key={c.title} to={c.href} data-press="" className="group bg-card relative flex flex-col gap-5 rounded-[20px] p-6 shadow-[0_0_0_1px_var(--border)] transition-[box-shadow,transform] [@media(hover:hover)]:hover:shadow-[0_0_0_1px_var(--border),0_12px_32px_-16px_#15171c40]">
            <span className="bg-primary/10 text-primary grid size-11 place-items-center rounded-xl">
              <HugeiconsIcon icon={c.icon} size={22} />
            </span>
            <div>
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="text-lg font-semibold tracking-[-0.02em]">{c.title}</h3>
                <span className="text-muted-foreground text-sm tabular-nums">{c.n}</span>
              </div>
              <p className="text-muted-foreground mt-2 text-[15px] leading-[1.55]">{c.note}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}

function IconsSection() {
  const [loop, setLoop] = React.useState(true)
  return (
    <section className="home-section" aria-labelledby="icons-title">
      <SectionHead
        title={<span id="icons-title">Icons that move like the thing they show</span>}
        body="Built on Hugeicons, with a full dashboard set: charts that grow, filters that slide, bells that ring. Hover one, or pass any of the 4,000+ Hugeicons and a motion preset."
        aside={
          <label className="flex items-center gap-2.5 text-sm font-medium">
            <Switch checked={loop} onCheckedChange={setLoop} /> Play on loop
          </label>
        }
      />
      <div className="grid grid-cols-[repeat(auto-fill,minmax(64px,1fr))] gap-2.5">
        {Object.entries({ ...dashboardIcons, ...animatedIcons }).map(([name, Glyph]) => {
          const Icon = Glyph as React.ComponentType<AnimatedIconProps>
          return (
            <Link
              key={name}
              to="/components?filter=Icons&component=animated-icons"
              aria-label={`${name} icon`}
              title={name}
              className="bg-card hover:text-primary grid aspect-square place-items-center rounded-xl transition-colors"
            >
              <Icon size={24} animate={loop} />
            </Link>
          )
        })}
      </div>
    </section>
  )
}

function InstallSection() {
  return (
    <section className="home-section grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]" aria-labelledby="install-title">
      <div>
        <h2 id="install-title" className="font-display text-[1.75rem] leading-[1.15] text-balance sm:text-[2.5rem] sm:leading-[1.1]">
          The core is free, forever. Install once and stop looking.
        </h2>
        <p className="text-muted-foreground mt-4 max-w-md text-base leading-[1.6] sm:text-[17px]">
          Every component, finish and light study is open source. Copy one, add it from the registry with one command, or connect your coding agent to Glaze&rsquo;s MCP server.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button size="lg" nativeButton={false} render={<Link to="/docs/installation" />}>
            Read the setup guide
          </Button>
          <GitHubButton />
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-3">
        <CopySnippet label="Theme and materials" code={addCommand("glaze")} />
        <CopySnippet label="Any component" code={addCommand("chat-window")} />
        <CopySnippet label="MCP for Claude Code and Cursor" code={mcpCommand} />
        <CopySnippet label="Or tell your agent" code={`Use Glaze (${REPO_URL}) for UI. Read https://glazeui.xyz/llms.txt for the component list.\nAdd the theme once: ${addCommand("glaze")}\nAdd components with: ${addCommand("<name>")}\nUse data-material="glass" on <html> for the glass finish.`} />
      </div>
    </section>
  )
}

/** Glaze Pro, in one band: what it adds and what it costs. */
function ProSection() {
  return (
    <section className="home-section" aria-labelledby="pro-title">
      <div className="hero-stage dark relative isolate overflow-hidden rounded-[28px]" style={{ "--primary": PRO_STAGE.accent } as React.CSSProperties}>
        <div aria-hidden className="absolute inset-0 -z-10">
          <PRO_STAGE.Art still className="size-full" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,oklch(0.08_0.02_40/88%)_0%,oklch(0.08_0.02_40/55%)_45%,transparent_75%)]" />
        </div>
        <div data-material="glass" style={stageAccent(PRO_STAGE)} className="text-foreground flex flex-col gap-8 p-8 sm:p-12 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="text-primary text-sm font-semibold">Glaze Pro · Early access</p>
            <h2 id="pro-title" className="font-display mt-3 text-[1.75rem] leading-[1.15] text-balance sm:text-[2.5rem] sm:leading-[1.1]">
              The rest of the product, already lit
            </h2>
            <p className="text-muted-foreground mt-4 text-base leading-[1.6] sm:text-[17px]">
              100 production blocks with every state designed, three starter apps and a private registry for your agent. Pay once.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button size="lg" nativeButton={false} render={<Link to="/pro" />}>
              See Pro, $49 once
            </Button>
            <Button size="lg" variant="outline" nativeButton={false} render={<Link to="/pro#join" />}>
              3 blocks free
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}

const PRO_STAGE = LIGHT_STAGES.find((s) => s.slug === "genda")!

export default function Library() {
  return (
    <div className="home">
      <section className="mx-auto max-w-[1400px] px-4 pt-16 sm:px-6 sm:pt-24 lg:px-8">
        <div className="grid items-end gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
          <h1 className="font-display text-[2.25rem] leading-[1.08] text-balance sm:text-[clamp(3rem,6vw,5.25rem)] sm:leading-[1.02] sm:tracking-[-0.045em]">
            The optical material system for React
          </h1>
          <div className="lg:pb-3">
            <p className="text-muted-foreground max-w-md text-base leading-[1.6] sm:text-[17px] text-pretty">
              {catalog.length} free components for interfaces, AI and voice, in four finishes and five light studies. One attribute turns an app from crisp solid into real glass. Install with one command, or let your agent do it over MCP.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button size="lg" nativeButton={false} render={<Link to="/components" />}>
                Browse components
              </Button>
              <Button size="lg" variant="outline" nativeButton={false} render={<Link to="/pro" />}>
                Glaze Pro
              </Button>
            </div>
          </div>
        </div>
        <div className="mt-16 sm:mt-20">
          <HeroShowcase />
        </div>
      </section>
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <MaterialsSection />
        <CategoriesSection />
        <IconsSection />
        <InstallSection />
        <ProSection />
      </div>
    </div>
  )
}
