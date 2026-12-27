import nav from "@/docs/nav.generated.json"
import catalog from "@/site/catalog.generated.json"

export type Block =
  | { type: "md"; text: string }
  | { type: "heading"; depth: number; text: string; id: string }
  | { type: "code"; lang: string; title?: string; code: string }
  | { type: "preview"; name: string; align?: string; className?: string; wrapperClassName?: string; hideCode?: boolean }
  | { type: "install"; cli?: string; packages?: string; source?: string }
  | { type: "source"; name?: string; title?: string }
  | { type: "widget"; name?: string }
  | { type: "callout"; text: string }
  | { type: "step"; text: string }

export type PageMeta = {
  slug: string
  /** docs: Glaze's guide pages. solid: inherited & Glaze originals. components: shadcn/ui's. */
  section: "docs" | "solid" | "components"
  /** "agents" on agent-specific components; the rest are general. */
  group?: string
  title: string
  description: string
}

export type Page = PageMeta & {
  blocks: Block[]
}

export const blockCount = nav.blockCount
export const pages = nav.pages as PageMeta[]
export const docs = pages.filter((page) => page.section === "docs")
/** For interfaces where an agent works: listed apart, after the general components. */
export const agents = pages.filter((page) => page.section === "solid" && page.group === "agents")
/** Every general-purpose component: shadcn/ui's, and Glaze's own that any product could use. */
export const components = pages
  .filter((page) => page.section === "components" || (page.section === "solid" && page.group !== "agents"))
  .sort((a, b) => a.title.localeCompare(b.title))

export const urlOf = (page: PageMeta) =>
  page.section === "docs" ? (page.slug === "introduction" ? "/docs" : `/docs/${page.slug}`) : `/docs/components/${page.slug}`

/** In the order the sidebar lists them, with the list of all components between the docs and the components. */
export const ordered: { title: string; url: string }[] = [
  ...docs.map((page) => ({ title: page.title, url: urlOf(page) })),
  { title: "Components", url: "/docs/components" },
  ...components.map((page) => ({ title: page.title, url: urlOf(page) })),
  ...agents.map((page) => ({ title: page.title, url: urlOf(page) })),
]

/**
 * Where a link written for ui.shadcn.com goes here: a component's page is this site's, and any
 * other page of theirs stays theirs.
 */
export function resolveHref(href: string): { to?: string; href?: string } {
  if (href.startsWith("#")) return { to: href }
  if (/^[a-z]+:/i.test(href)) return { href }
  const [path, hash = ""] = href.split("#")
  const component = path.match(/^\/docs\/components\/(?:base\/|radix\/)?([a-z0-9-]+)\/?$/)?.[1]
  const tail = hash ? `#${hash}` : ""
  if (component && pages.some((page) => page.section !== "docs" && page.slug === component)) return { to: `/docs/components/${component}${tail}` }
  // A component without a docs page has its page under Components.
  if (component && catalog.some((entry) => entry.slug === component)) return { to: `/components?component=${component}` }
  if (ordered.some((entry) => entry.url === path)) return { to: path + tail }
  // this site's own routes, and the files it serves next to them (llms.txt, the registry)
  if (/^\/(components|blocks|view)(\/|$)/.test(path)) return { to: path + tail }
  if (/^\/[\w./-]+\.(txt|json|css)$/.test(path)) return { href: path }
  return { href: `https://ui.shadcn.com${href}` }
}
