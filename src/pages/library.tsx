import * as React from "react"
import { Link } from "react-router-dom"
import { HugeiconsIcon } from "@hugeicons/react"
import { AiChat02Icon, DashboardSquare01Icon, LayoutGridIcon, MagicWand01Icon } from "@hugeicons/core-free-icons"

import { cn } from "@/lib/utils"
import {
  animatedIcons,
  dashboardIcons,
  type AnimatedIconProps,
} from "@/components/ui/animated-icons"
import { Button } from "@/components/ui/button"
import { CopySnippet } from "@/components/ui/copy-snippet"
import { Input } from "@/components/ui/input"
import { MATERIALS } from "@/components/ui/material-picker"
import { PalettePicker } from "@/components/ui/palette-picker"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Switch } from "@/components/ui/switch"
import { ACCENT_KEY, applyAccent } from "@/site/accent"
import catalog from "@/site/catalog.generated.json"
import { blockCount } from "@/site/pages"
import { useMaterial } from "@/site/material"
import { ShaderStage } from "@/site/shader-stage"
import { addCommand, GitHubButton, mcpCommand, REPO_URL } from "@/site/github"
import { StudyTile } from "@/site/preview-tile"
import { Showcase } from "./home-showcase"
import "./home.css"

const count = (category: string) => catalog.filter((e) => e.category === category).length

function SectionHead({ title, body, aside }: { title: React.ReactNode; body?: string; aside?: React.ReactNode }) {
  return (
    <div className="mb-12 flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
      <div className="max-w-[44rem]">
        {/* Two-tone: the claim, then the detail in grey. */}
        <h2 className="font-display text-[1.75rem] leading-[1.15] text-balance sm:text-[2.25rem] sm:leading-[1.12]">
          {title}
          {body && <span className="text-muted-foreground"> {body}</span>}
        </h2>
      </div>
      {aside}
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
        title={<span id="materials-title">One component, four finishes.</span>}
        body="Switch the whole site, or set one attribute on any element and only that part changes."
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
  { title: "AI & voice", note: "Chat window, model picker, token counter, live transcription, voice orb and more.", href: "/components?group=AI+and+voice", n: count("AI & Voice"), icon: AiChat02Icon },
  { title: "Animated icons", note: "Hugeicons that move like what they stand for. Animate any of 4,000+.", href: "/components?filter=Icons&component=animated-icons", n: Object.keys(animatedIcons).length + Object.keys(dashboardIcons).length, icon: MagicWand01Icon },
  { title: "Blocks", note: "Dashboards, sign-in pages and sidebars, ready to drop in.", href: "/blocks", n: blockCount, icon: DashboardSquare01Icon },
]

function CategoriesSection() {
  return (
    <section className="home-section" aria-labelledby="everything-title">
      <SectionHead title={<span id="everything-title">Stop collecting libraries.</span>} body="Interface, AI and motion, designed together: one spacing scale, one type system, one set of colors and materials." />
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
        title={<span id="icons-title">Icons that move like the thing they show.</span>}
        body="Charts that grow, bells that ring. Animate any of 4,000+ Hugeicons."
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
      <SectionHead
        title={<span id="pro-title">Build free. Pro is coming.</span>}
        body="The components stay free for good. Glaze Pro, with production blocks, starter apps and a private registry, is on its way."
        aside={
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" nativeButton={false} render={<Link to="/pro" />}>
              Join the waitlist
            </Button>
          </div>
        }
      />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StudyTile slug="diya" tier="Free" className="h-56" />
        <StudyTile slug="genda" tier="Free" className="h-56" />
        <StudyTile slug="kolam" tier="Free" className="h-56" />
        <StudyTile slug="bawdi" tier="Free" className="h-56" />
      </div>
    </section>
  )
}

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
          <Showcase />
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
