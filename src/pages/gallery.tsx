import * as React from "react"
import { Link, useSearchParams } from "react-router-dom"

import { cn } from "@/lib/utils"
import { BrowseBar } from "@/site/browse-bar"
import catalog from "@/site/catalog.generated.json"
import { exampleOf } from "@/site/component-preview"
import { matchesSearch } from "@/site/component-search"
import { useInBrowser } from "@/site/in-browser"
import { Recover } from "@/site/later"
import { NEW_COMPONENTS } from "@/site/new"
import { STILLS } from "./gallery-stills"

/*
 * Every component at once, each one running in its tile. A tile is a window of a fixed size (`w` wide,
 * three quarters as high) scaled to its column, so a component looks the same in it on every screen.
 */

type Entry = (typeof catalog)[number]

const GROUPS: { name: string; slugs: string }[] = [
  { name: "AI and voice", slugs: "chat-window citations artifact-panel task-list composer voice-orb live-transcript streaming-text tool-steps reasoning ask-card diff-view audio-player voice-input audio-waveform message message-scroller markdown questionnaire task-notice prompt-suggestions model-picker context-ring token-counter turn-status status-glyph dot-loader speak-button attachment bubble" },
  { name: "Buttons and actions", slugs: "button button-group undo-button toggle toggle-group copy-snippet animated-icons dropdown-menu context-menu menubar command" },
  { name: "Forms", slugs: "input field input-group textarea password-field input-otp number-field tag-input select combobox native-select checkbox radio-group switch slider option-card file-upload inline-edit calendar date-range-picker palette-picker material-picker label" },
  { name: "Overlays", slugs: "dialog alert-dialog drawer sheet popover hover-card tooltip" },
  { name: "Feedback", slugs: "sonner toast alert status-pill status-callout progress spinner skeleton empty" },
  { name: "Data and text", slugs: "chart table text-morph animated-number tree-view card item avatar badge tag tone-badge marker kbd" },
  { name: "Navigation and layout", slugs: "tabs accordion sidebar navigation-menu breadcrumb pagination carousel resizable panel scroll-area collapsible separator color-surface aspect-ratio direction" },
]
const bySlug = new Map(catalog.map((entry) => [entry.slug, entry]))
const listed = new Set(GROUPS.flatMap((group) => group.slugs.split(" ")))
const groups = GROUPS.map((group, i) => ({
  name: group.name,
  entries: [
    ...group.slugs.split(" ").flatMap((slug) => bySlug.get(slug) ?? []),
    // A component that is new and not placed yet still shows, at the end.
    ...(i === GROUPS.length - 1 ? catalog.filter((entry) => !listed.has(entry.slug)) : []),
  ],
}))

/** How a component is shown: the window's width, another example than the first, or from its top edge. */
const SHOW: Record<string, { w?: number; example?: string; top?: boolean }> = {
  "chat-window": { w: 640 }, citations: { w: 480 }, "artifact-panel": { w: 520 }, "task-list": { w: 420, example: "task-list-states" }, "voice-orb": { w: 340 }, "live-transcript": { w: 440 }, "streaming-text": { w: 380 },
  "tool-steps": { w: 420, example: "tool-steps-list" }, questionnaire: { w: 560 }, message: { w: 480 }, "message-scroller": { w: 560 },
  "prompt-suggestions": { w: 620 }, "model-picker": { w: 320 }, "context-ring": { w: 190 }, "token-counter": { w: 340 },
  "turn-status": { w: 340 }, "dot-loader": { w: 400 }, attachment: { w: 460 }, bubble: { w: 460 }, "speak-button": { w: 360 },
  button: { w: 560 }, "button-group": { w: 340 }, "undo-button": { w: 380 }, toggle: { w: 270 }, "toggle-group": { w: 540 },
  "dropdown-menu": { w: 330 }, "context-menu": { w: 360 }, menubar: { w: 360 }, command: { w: 460 }, "animated-icons": { w: 540 },
  input: { w: 340 }, field: { w: 360, example: "field-input" }, "input-group": { w: 350 }, textarea: { w: 340 }, "password-field": { w: 350 },
  "input-otp": { w: 270 }, select: { w: 330 }, combobox: { w: 330 }, "native-select": { w: 290 }, checkbox: { w: 380 },
  "radio-group": { w: 300 }, switch: { w: 560 }, slider: { w: 470 }, "inline-edit": { w: 320 }, "date-range-picker": { w: 460 },
  calendar: { w: 660 }, "palette-picker": { w: 660 }, "material-picker": { w: 540 }, label: { w: 310 },
  popover: { w: 330 }, "hover-card": { w: 400 }, tooltip: { w: 250 }, progress: { w: 420 }, spinner: { w: 360 }, skeleton: { w: 340 },
  chart: { w: 460 }, table: { w: 560 }, "animated-number": { w: 430 }, "text-morph": { w: 230 }, "status-pill": { w: 430 }, "tree-view": { w: 520 }, card: { w: 500 },
  "audio-player": { w: 500 }, "ask-card": { w: 430 }, "number-field": { w: 480 }, "aspect-ratio": { w: 420 }, item: { w: 440 }, tabs: { w: 440 }, resizable: { w: 430 }, toast: { w: 420 }, sonner: { w: 380 }, empty: { w: 400 },
  avatar: { w: 360 }, badge: { w: 370 }, "tone-badge": { w: 350 }, kbd: { w: 240 }, sidebar: { w: 480 }, "navigation-menu": { w: 500 },
  breadcrumb: { w: 360 }, pagination: { w: 350 }, carousel: { w: 620 }, panel: { w: 330 }, "scroll-area": { w: 440 }, "color-surface": { w: 380 },
}

function Tile({ entry, docs }: { entry: Entry; docs?: boolean }) {
  const box = React.useRef<HTMLDivElement>(null)
  const [near, setNear] = React.useState(false)
  React.useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      setNear(true)
      io.disconnect()
    }, { rootMargin: "400px" })
    io.observe(box.current!)
    return () => io.disconnect()
  }, [])
  const { w = 400, example = entry.examples[0], top } = SHOW[entry.slug] ?? {}
  const Shown = STILLS[entry.slug] ?? exampleOf(example)
  return (
    <li className="gallery-tile group ring-border bg-card relative min-w-0 overflow-hidden rounded-[18px] ring-1">
      <div ref={box} aria-hidden inert className="pointer-events-none relative aspect-4/3 overflow-hidden select-none [content-visibility:auto] contain-strict">
        {near && Shown && (
          <div
            className={cn("absolute top-0 left-0 flex origin-top-left justify-center p-8", top ? "items-start" : "items-center")}
            style={{ width: w, height: w * 0.75, transform: `scale(calc(var(--tile) / ${w}))` }}
          >
            <Recover quiet>
              <React.Suspense fallback={null}>{entry.slug === "chart" ? <div className="w-full"><Shown /></div> : <Shown />}</React.Suspense>
            </Recover>
          </div>
        )}
      </div>
      <Link
        to={docs ? `/docs/components/${entry.slug}` : `/components?component=${entry.slug}`}
        className="text-muted-foreground group-hover:text-foreground block truncate px-3 pt-1 pb-3 text-[13px] outline-none transition-colors after:absolute after:inset-0 after:rounded-[18px] focus-visible:after:ring-2 focus-visible:after:ring-ring sm:px-4 sm:pb-3.5"
      >
        {entry.title}
      </Link>
      {NEW_COMPONENTS.has(entry.slug) && <span className="bg-background text-primary dark:text-[color-mix(in_oklab,var(--primary)_72%,white)] ring-border pointer-events-none absolute top-3 right-3 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1">New</span>}
    </li>
  )
}

/** Groups of tiles. The columns are equal, so one measure serves every tile. */
function Groups({ list, docs }: { list: { name: string; entries: Entry[] }[]; docs?: boolean }) {
  const grid = React.useRef<HTMLDivElement>(null)
  React.useLayoutEffect(() => {
    const el = grid.current!
    const measure = () => {
      const tile = el.querySelector<HTMLElement>(".gallery-tile")
      if (tile) el.style.setProperty("--tile", String(tile.clientWidth))
    }
    const ro = new ResizeObserver(measure)
    measure()
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div ref={grid}>
      {list.map((g) => (
        <section key={g.name} aria-label={g.name} className={docs ? "mt-10" : "mt-8 first:mt-5 sm:mt-14 sm:first:mt-6"}>
          <h2 className="mb-4 text-[15px] font-semibold tracking-[-0.01em]">{g.name}</h2>
          <ul className={cn("grid grid-cols-2 gap-2.5 sm:gap-3 md:grid-cols-3", !docs && "xl:grid-cols-4")}>
            {g.entries.map((entry) => <Tile key={entry.slug} entry={entry} docs={docs} />)}
          </ul>
        </section>
      ))}
    </div>
  )
}

/** The same tiles on the docs' index, leading to each component's docs. */
export function DocsGallery() {
  return <Groups docs list={groups.map((g) => ({ ...g, entries: g.entries.filter((entry) => entry.hasDocs) })).filter((g) => g.entries.length)} />
}

const isNew = (entry: Entry) => NEW_COMPONENTS.has(entry.slug)

export function Gallery() {
  const [params, setParams] = useSearchParams()
  const inBrowser = useInBrowser()
  const search = params.get("q") ?? ""
  const asked = params.get("group") ?? "All"
  const group = asked === "New" || groups.some((g) => g.name === asked) ? asked : "All"
  const set = (key: string, value: string | null) =>
    setParams((now) => {
      const next = new URLSearchParams(now)
      if (value) next.set(key, value)
      else next.delete(key)
      return next
    }, { replace: true, preventScrollReset: true })

  const shown = (group === "New" ? [{ name: "New", entries: groups.flatMap((g) => g.entries).filter(isNew) }] : groups.filter((g) => group === "All" || g.name === group))
    .map((g) => ({ ...g, entries: g.entries.filter((entry) => matchesSearch(entry, search)) }))
    .filter((g) => g.entries.length)
  const count = shown.reduce((sum, g) => sum + g.entries.length, 0)

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 pt-12 pb-24 sm:px-6 sm:pt-16 lg:px-8">
      <div className="text-center">
        <h1 className="font-display text-[2.25rem] leading-[1.06] sm:text-[3.25rem] sm:tracking-[-0.045em]">{catalog.length} components</h1>
        <p className="text-muted-foreground mx-auto mt-4 mb-7 max-w-md text-base leading-[1.6] text-balance sm:mb-10 sm:text-[17px]">Every one is running below. Pick one to try it and take its code.</p>
      </div>
      <BrowseBar
        search={search} onSearch={(q) => set("q", q || null)} placeholder="Search components" label="Search components, by name or by what they do"
        options={["All", "New", ...groups.map((g) => g.name)].map((name) => ({ value: name, label: name }))}
        value={group} onPick={(name) => set("group", name === "All" ? null : name)}
      />
      <p role="status" className="sr-only">{inBrowser && (search || group !== "All") ? `${count} ${count === 1 ? "component" : "components"}` : ""}</p>
      <Groups list={shown} />
      {!count && (
        <div className="mt-20 text-center">
          <p className="text-sm font-medium">{search ? `Nothing here is called “${search}”.` : "Nothing here yet."}</p>
          <button type="button" onClick={() => setParams({}, { replace: true })} className="text-muted-foreground hover:text-foreground mt-2 cursor-pointer text-sm underline underline-offset-4">Show all {catalog.length}</button>
        </div>
      )}
    </div>
  )
}
