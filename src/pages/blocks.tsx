import * as React from "react"
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, ExternalLinkIcon, MonitorIcon, RotateCwIcon, SmartphoneIcon, TabletIcon, TerminalIcon } from "lucide-react"
import { Link, useParams, useSearchParams } from "react-router-dom"

import { cn } from "@/lib/utils"
import { NotFound } from "@/pages/not-found"
import { blocks, type Block } from "@/blocks"
import { Button, buttonVariants } from "@/components/ui/button"
import { Toaster } from "@/components/ui/sonner"
import { StatusGlyph } from "@/components/ui/status-glyph"
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard"
import { Recover } from "@/site/later"
import { BlockTile } from "@/site/block-tile"
import { BrowseBar } from "@/site/browse-bar"
import { CodeBlock } from "@/site/code"
import { addCommand, REPO } from "@/site/github"
import { useTheme } from "@/site/theme"

const base = import.meta.env.BASE_URL.replace(/\/$/, "")

const WIDTHS = [
  { name: "Desktop", icon: MonitorIcon, width: "100%" },
  { name: "Tablet", icon: TabletIcon, width: "768px" },
  { name: "Mobile", icon: SmartphoneIcon, width: "390px" },
]

/** One block: a bar to switch between looking at it and reading it, then the block in a frame of its own. */
function BlockViewer({ block }: { block: Block }) {
  const { theme } = useTheme()
  const [view, setView] = React.useState<"preview" | "code">("preview")
  const [width, setWidth] = React.useState(WIDTHS[0].width)
  const [round, setRound] = React.useState(0)
  const [state, setState] = React.useState(block.states?.[0] ?? "ready")
  const { isCopied, copyToClipboard } = useCopyToClipboard()
  const [file, setFile] = React.useState(0)
  const [source, setSource] = React.useState("")
  // The frame is kept out of sight until what is in it has been drawn: a window that is still
  // loading is white for a moment, and on a dark page that is a flash.
  const frame = `${theme}-${round}-${state}`
  const [drawn, setDrawn] = React.useState("")
  // Glaze's own come from its registry; shadcn/ui's from shadcn/ui, and take the material from the stylesheet.
  const command = block.own ? addCommand(block.name) : `npx shadcn@latest add ${block.name}`
  // The frame is a window of its own: it is told the theme, and loaded again when the theme changes.
  const address = `${base}/view/${block.name}?theme=${theme}${state === "ready" ? "" : `&state=${state}`}`

  React.useEffect(() => {
    if (view !== "code") return
    let live = true
    setSource("")
    void block.files[file]?.load().then((text) => {
      if (live) setSource(text)
    })
    return () => {
      live = false
    }
  }, [view, file, block])

  return (
    <section aria-label="The block">
      <div className="flex flex-wrap items-center gap-2 pb-3">
        <div className="glass-panel flex gap-0.5 rounded-lg p-0.5 text-sm">
          {(["preview", "code"] as const).map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={view === name}
              onClick={() => setView(name)}
              className={cn("rounded-md px-2.5 py-1 text-muted-foreground capitalize outline-none hover:text-foreground", view === name && "glass-chosen text-foreground")}
            >
              {name}
            </button>
          ))}
        </div>
        {block.pro && <span className="bg-foreground text-background rounded-md px-1.5 py-0.5 text-[11px] font-semibold">Pro</span>}
        <span className="flex-1" />
        {block.states && block.states.length > 1 && (
          <div role="group" aria-label="State" className="glass-panel flex gap-0.5 rounded-lg p-0.5 text-xs">
            {block.states.map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={state === name}
                onClick={() => {
                  setView("preview")
                  setState(name)
                }}
                className={cn("rounded-md px-2 py-1 text-muted-foreground capitalize outline-none hover:text-foreground", state === name && "glass-chosen text-foreground")}
              >
                {name}
              </button>
            ))}
          </div>
        )}
        <div className="glass-panel hidden gap-0.5 rounded-lg p-0.5 md:flex">
          {WIDTHS.map((entry) => (
            <button
              key={entry.name}
              type="button"
              title={entry.name}
              aria-pressed={width === entry.width}
              onClick={() => {
                setView("preview")
                setWidth(entry.width)
              }}
              className={cn("flex size-7 items-center justify-center rounded-md text-muted-foreground outline-none hover:text-foreground", width === entry.width && "glass-chosen text-foreground")}
            >
              <entry.icon className="size-4" />
            </button>
          ))}
          <a href={address} target="_blank" rel="noreferrer" title="Full screen, in a new tab" aria-label="Open full screen, in a new tab" className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:text-foreground">
            <ExternalLinkIcon className="size-4" />
          </a>
          <button type="button" title="Load it again" onClick={() => setRound((value) => value + 1)} className="flex size-7 items-center justify-center rounded-md text-muted-foreground outline-none hover:text-foreground">
            <RotateCwIcon className="size-4" />
          </button>
        </div>
        {block.pro ? (
          <Link to="/pro" data-slot="button" data-variant="outline" className={cn(buttonVariants({ variant: "outline", size: "sm" }), "text-xs")}>
            With Glaze Pro
          </Link>
        ) : (
          <Button variant="outline" size="sm" className="max-w-full font-mono text-xs" onClick={() => copyToClipboard(command)}>
            {isCopied ? <CheckIcon /> : <TerminalIcon />}
            <span className="truncate">npx shadcn add {block.own ? `${REPO}/${block.name}` : block.name}</span>
          </Button>
        )}
      </div>

      {view === "preview" ? (
        <div style={{ height: block.height ?? 720 }} className="relative overflow-hidden rounded-xl border bg-transparent p-0">
          {drawn !== frame && (
            <div className="absolute inset-0 flex items-center justify-center">
              <StatusGlyph activity="running" />
            </div>
          )}
          <iframe
            key={frame}
            src={address}
            aria-label={block.title}
            onLoad={() => window.setTimeout(() => setDrawn(frame), 120)}
            style={{ width }}
            className={cn("relative mx-auto block h-full max-w-full transition-[width,opacity] duration-200", drawn !== frame && "opacity-0")}
          />
        </div>
      ) : (
        <div className="flex flex-col gap-3 md:flex-row md:flex-wrap">
          {block.note && <p className="w-full text-sm text-muted-foreground">{block.note}</p>}
          {block.files.length > 1 && (
            <div className="glass-panel flex shrink-0 gap-px overflow-x-auto rounded-xl p-1.5 md:w-56 md:flex-col md:self-start">
              {block.files.map((entry, index) => (
                <button
                  key={entry.path}
                  type="button"
                  aria-pressed={index === file}
                  onClick={() => setFile(index)}
                  className={cn("shrink-0 truncate rounded-sm px-2 py-1 text-left font-mono text-xs text-muted-foreground outline-none hover:text-foreground", index === file && "glass-chosen text-foreground")}
                >
                  {entry.path}
                </button>
              ))}
            </div>
          )}
          <CodeBlock
            className="my-0 min-w-0 flex-1 [&_pre]:max-h-[720px]"
            title={block.files[file].path}
            lang={block.files[file].path.endsWith(".json") ? "json" : "tsx"}
            code={source}
          />
        </div>
      )}
    </section>
  )
}

/** The groups in the order they are listed, under the names people look for. */
const GROUPS: { category: Block["category"]; title: string }[] = [
  { category: "Agents", title: "Agents" },
  { category: "Dashboard", title: "Dashboards" },
  { category: "Sidebar", title: "Sidebars" },
  { category: "Login", title: "Logins" },
]
const inGroup = (category: string) => blocks.filter((b) => b.category === category)
const TILES = "grid gap-3 sm:grid-cols-2 lg:grid-cols-3"

/** Every block, small and running. `/blocks?category=Login` opens on one group. */
export function Blocks() {
  const [params, setParams] = useSearchParams()
  const search = params.get("q") ?? ""
  const asked = params.get("category") ?? "All"
  const chosen = GROUPS.some((g) => g.category === asked) ? asked : "All"
  const set = (key: string, value: string | null) =>
    setParams((now) => {
      const next = new URLSearchParams(now)
      if (value) next.set(key, value)
      else next.delete(key)
      return next
    }, { replace: true, preventScrollReset: true })
  const needle = search.trim().toLowerCase()
  const fits = (b: Block) => (chosen === "All" || b.category === chosen) && `${b.title} ${b.description} ${b.name} ${b.category}`.toLowerCase().includes(needle)
  const shown = GROUPS.map((g) => ({ ...g, all: inGroup(g.category).filter(fits) })).filter((g) => g.all.length)
  const count = shown.reduce((sum, g) => sum + g.all.length, 0)
  return (
    <div className="mx-auto w-full max-w-[1400px] flex-1 px-4 pt-12 pb-24 sm:px-6 sm:pt-16 lg:px-8">
      <header className="text-center">
        <h1 className="font-display text-[2.25rem] leading-[1.06] sm:text-[3.25rem] sm:tracking-[-0.045em]">Blocks</h1>
        <p className="text-muted-foreground mx-auto mt-4 mb-7 max-w-lg text-base leading-[1.6] text-balance sm:mb-10 sm:text-[17px]">
          Whole screens built from the components. Pick one to use it, resize it and get its code.
        </p>
      </header>
      <BrowseBar
        search={search} onSearch={(q) => set("q", q || null)} placeholder="Search blocks" label="Search blocks"
        options={[
          { value: "All", label: "All" },
          ...GROUPS.map((g) => ({ value: g.category, label: g.title })),
        ]}
        value={chosen} onPick={(name) => set("category", name === "All" ? null : name)}
      />
      <p role="status" className="sr-only">{chosen === "All" && !needle ? "" : `${count} ${count === 1 ? "block" : "blocks"}`}</p>
      {shown.map((g) => (
        <section key={g.category} aria-label={g.title} className="mt-8 first-of-type:mt-5 sm:mt-14 sm:first-of-type:mt-6">
          <h2 className="mb-4 text-[15px] font-semibold tracking-[-0.01em]">{g.title}</h2>
          <ul className={TILES}>{g.all.map((b) => <BlockTile key={b.name} block={b} />)}</ul>
        </section>
      ))}
      {!count && (
        <div className="mt-20 text-center">
          <p className="text-sm font-medium">{search ? `Nothing here is called “${search}”.` : "Nothing here yet."}</p>
          <button type="button" onClick={() => setParams({}, { replace: true })} className="text-muted-foreground hover:text-foreground mt-2 cursor-pointer text-sm underline underline-offset-4">Show all {blocks.length}</button>
        </div>
      )}
    </div>
  )
}

const ORDER = GROUPS.flatMap((g) => inGroup(g.category))

/** One block: what it is, the thing itself, and the ones beside it. */
export function BlockPage() {
  const { name } = useParams()
  const at = ORDER.findIndex((b) => b.name === name)
  const block = ORDER[at]
  React.useEffect(() => {
    if (!block) return
    const before = document.title
    document.title = `${block.title}: Glaze blocks`
    return () => { document.title = before }
  }, [block])
  if (!block) return <NotFound />
  const group = GROUPS.find((g) => g.category === block.category)!
  const near = inGroup(block.category)
  const i = near.indexOf(block)
  // The next few in the group, going round.
  const more = Array.from({ length: Math.min(3, near.length - 1) }, (_, k) => near[(i + 1 + k) % near.length])
  const step = "text-muted-foreground hover:text-foreground hover:bg-accent focus-visible:ring-ring inline-flex h-8 min-w-0 items-center gap-1.5 rounded-lg px-2 text-[13px] font-medium outline-none transition-colors focus-visible:ring-2"
  return (
    <div className="mx-auto w-full max-w-[1400px] flex-1 px-4 pt-5 pb-24 sm:px-6 lg:px-8">
      <nav aria-label="Blocks" className="-mx-2 flex items-center justify-between gap-3">
        <span className="flex min-w-0 items-center">
          <Link to="/blocks" className={step}><ArrowLeftIcon className="size-3.5 shrink-0" /> Blocks</Link>
          <span aria-hidden className="text-muted-foreground/50 text-[13px]">/</span>
          <Link to={`/blocks?category=${block.category}`} className={step}><span className="truncate">{group.title}</span></Link>
        </span>
        <span className="flex min-w-0 items-center">
          {[{ b: ORDER[at - 1], word: "Previous" }, { b: ORDER[at + 1], word: "Next" }].map(({ b, word }) => b && (
            <Link key={word} to={`/blocks/${b.name}`} aria-label={`${word}: ${b.title}`} className={step}>
              {word === "Previous" && <ArrowLeftIcon className="size-3.5 shrink-0" />}
              <span className="max-w-40 truncate max-md:hidden">{b.title}</span>
              {word === "Next" && <ArrowRightIcon className="size-3.5 shrink-0" />}
            </Link>
          ))}
        </span>
      </nav>
      <h1 className="font-display mt-7 text-[1.875rem] leading-[1.12] sm:mt-9 sm:text-[2.5rem] sm:leading-[1.1]">{block.title}</h1>
      <p className="text-muted-foreground mt-3 mb-7 max-w-2xl text-base leading-[1.6] text-pretty sm:text-[17px]">{block.description}.</p>
      <BlockViewer key={block.name} block={block} />
      {more.length > 0 && (
        <section aria-labelledby="more" className="mt-16">
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <h2 id="more" className="text-[15px] font-semibold tracking-[-0.01em]">More in {group.title.toLowerCase()}</h2>
            <Link to={`/blocks?category=${block.category}`} className="text-muted-foreground hover:text-foreground rounded text-[13px] font-medium">See all {near.length}</Link>
          </div>
          <ul className={TILES}>{more.map((b) => <BlockTile key={b.name} block={b} />)}</ul>
        </section>
      )}
    </div>
  )
}

/** A block by itself, filling the window: what the frame on the Blocks page shows. */
export function BlockView() {
  const { name } = useParams()
  const block = blocks.find((entry) => entry.name === name)
  if (!block) return null
  return (
    // shadcn/ui's blocks ask for their pictures from the root of the site ("/placeholder.svg"). Where
    // the site lives under a path, one that was not found there is asked for again under that path.
    <div
      className="contents"
      onErrorCapture={(event) => {
        const image = event.target
        if (!(image instanceof HTMLImageElement) || image.dataset.retried) return
        image.dataset.retried = "1"
        image.src = `${base}/placeholder.svg`
      }}
    >
      <Recover><React.Suspense fallback={null}>
        <block.component />
      </React.Suspense></Recover>
      <Toaster />
    </div>
  )
}
