import * as React from "react"
import { Navigate, Route, Routes, useLocation, useNavigationType } from "react-router-dom"

import { Toaster } from "@/components/ui/sonner"
import { Toaster as ToastToaster } from "@/components/ui/toast"
import { TooltipProvider } from "@/components/ui/tooltip"
import Library from "@/pages/library"
import { NotFound } from "@/pages/not-found"
import { SiteFooter } from "@/site/site-footer"
import { ACCENT_KEY, applyAccent } from "@/site/accent"
import { later, Recover } from "@/site/later"
import { SiteHeader } from "@/site/site-header"

const Collection = later(() => import("@/pages/collection"), true)
const Pro = later(() => import("@/pages/pro"), true)
const DocsLayout = later(() => import("@/site/docs").then((m) => ({ default: m.DocsLayout })), true)
const DocPage = later(() => import("@/site/docs").then((m) => ({ default: m.DocPage })), true)
const ComponentsIndex = later(() => import("@/site/docs").then((m) => ({ default: m.ComponentsIndex })), true)
const DevBanner = later(() => import("@/pages/dev-banner").then((m) => ({ default: m.DevBanner })), true)
const DevExamples = later(() => import("@/pages/dev-examples").then((m) => ({ default: m.DevExamples })), true)
const DevWorst = later(() => import("@/pages/dev-worst"), true)
const DevLaunch = later(() => import("@/pages/dev-launch"), true)
// Concept studies for a future finish: a page of its own, fetched only when visited.
const LightStudies = later(() => import("@/studies/light/page"), true)
// The blocks carry their own source to show it: fetched with the Blocks page, not with every page.
const Blocks = later(() => import("@/pages/blocks").then((page) => ({ default: page.Blocks })), true)
const BlockPage = later(() => import("@/pages/blocks").then((page) => ({ default: page.BlockPage })), true)
const BlockView = later(() => import("@/pages/blocks").then((page) => ({ default: page.BlockView })), true)

function PageFallback() {
  return <div className="min-h-svh flex-1" aria-hidden="true" />
}

const PLACES = "glaze:places"
const places: Record<string, number> = (() => {
  try { return JSON.parse(sessionStorage.getItem(PLACES) ?? "{}") } catch { return {} }
})()

/**
 * A new page starts at its top, or at the place the link names. Going back, or loading again, returns
 * to where the reader was: pages fill in after they open, so the place is tried until it is there, or
 * until the reader takes over.
 */
function ScrollToPlace() {
  const { pathname, search, hash, key } = useLocation()
  const type = useNavigationType()
  // One component's page and the list of them share an address, and are two pages all the same.
  const view = pathname === "/components" && new URLSearchParams(search).has("component") ? "/components?component" : pathname
  const id = `${key} ${pathname}`
  const here = React.useRef(id)
  const last = React.useRef<string | null>(null)
  const settling = React.useRef(false)

  React.useEffect(() => {
    history.scrollRestoration = "manual"
    const note = () => { if (!settling.current) places[here.current] = window.scrollY }
    const keep = () => {
      try { sessionStorage.setItem(PLACES, JSON.stringify(Object.fromEntries(Object.entries(places).slice(-60)))) } catch { /* not kept */ }
    }
    window.addEventListener("scroll", note, { passive: true })
    window.addEventListener("pagehide", keep)
    return () => {
      window.removeEventListener("scroll", note)
      window.removeEventListener("pagehide", keep)
    }
  }, [])

  React.useLayoutEffect(() => {
    here.current = id
    const first = last.current === null
    const moved = last.current !== view
    last.current = view
    const opened = first ? (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.type : undefined
    const back = first ? opened === "reload" || opened === "back_forward" : type === "POP"
    const y = back ? places[id] : undefined
    let find: () => number | null
    if (y !== undefined) find = () => y - window.scrollY
    else if (hash) {
      let name = hash.slice(1)
      try { name = decodeURIComponent(name) } catch { /* a malformed escape can still be a name */ }
      find = () => {
        const place = document.getElementById(name)
        return place && place.getBoundingClientRect().top - (parseFloat(getComputedStyle(place).scrollMarginTop) || 0)
      }
    } else {
      // The same page with another filter or tab stays where it is; a link to a group opens it from its top.
      if (!first && (moved || (type === "PUSH" && pathname === "/blocks"))) window.scrollTo({ top: 0, behavior: "instant" })
      places[id] = window.scrollY
      return
    }
    const until = performance.now() + 2500
    let frame = 0
    let still = 0
    settling.current = true
    const stop = () => {
      cancelAnimationFrame(frame)
      if (settling.current) places[id] = window.scrollY
      settling.current = false
    }
    const follow = () => {
      const off = find()
      if (off && Math.abs(off) > 2) {
        window.scrollBy({ top: off, behavior: "instant" })
        still = 0
      } else if (off !== null) still++
      // There, and not moved by what loads around it for half a second.
      if (still < 30 && performance.now() < until) frame = requestAnimationFrame(follow)
      else stop()
    }
    const takeover = ["wheel", "touchstart", "pointerdown", "keydown"]
    follow()
    takeover.forEach((name) => window.addEventListener(name, stop, { passive: true, once: true }))
    return () => {
      cancelAnimationFrame(frame)
      settling.current = false
      takeover.forEach((name) => window.removeEventListener(name, stop))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, view, hash])
  return null
}

export function App() {
  const { pathname } = useLocation()
  React.useLayoutEffect(() => {
    try { applyAccent(localStorage.getItem(ACCENT_KEY) ?? "") } catch { /* use original palette */ }
  }, [])
  // The README's banner is a picture of the material and nothing else: no header, no footer behind it.
  if (import.meta.env.DEV && pathname === "/dev/banner") return <React.Suspense fallback={null}><DevBanner /></React.Suspense>
  // The launch video, drawn frame by frame for video/render.mjs.
  if (import.meta.env.DEV && pathname === "/dev/launch") return <React.Suspense fallback={null}><DevLaunch /></React.Suspense>
  // The light studies stand on their own ground: no header, no footer, none of the site's theme.
  if (pathname === "/studies/light") return <React.Suspense fallback={null}><LightStudies /></React.Suspense>
  // A block by itself, in a window of its own: no header, no footer round it.
  if (pathname.startsWith("/view/")) {
    return (
      <TooltipProvider>
        <Routes>
          <Route
            path="view/:name"
            element={
              <React.Suspense fallback={null}>
                <BlockView />
              </React.Suspense>
            }
          />
        </Routes>
      </TooltipProvider>
    )
  }

  return (
    <TooltipProvider>
      <ScrollToPlace />
      <div data-slot="layout" className="group/layout relative z-10 flex min-h-svh flex-col">
        <SiteHeader />
        <main className="flex min-h-0 flex-1 flex-col">
          <Recover at={pathname}><Routes>
            <Route index element={<Library />} />
            <Route path="components" element={<React.Suspense fallback={<PageFallback />}><Collection /></React.Suspense>} />
            <Route path="pro" element={<React.Suspense fallback={<PageFallback />}><Pro /></React.Suspense>} />
            <Route path="create" element={<Navigate to="/components" replace />} />
            <Route path="color-study" element={<Navigate to="/" replace />} />
            <Route
              path="blocks"
              element={
                <React.Suspense fallback={<PageFallback />}>
                  <Blocks />
                </React.Suspense>
              }
            />
            <Route path="blocks/:name" element={<React.Suspense fallback={<PageFallback />}><BlockPage /></React.Suspense>} />
            <Route path="docs" element={<React.Suspense fallback={<PageFallback />}><DocsLayout /></React.Suspense>}>
              <Route index element={<React.Suspense fallback={<PageFallback />}><DocPage section="docs" /></React.Suspense>} />
              <Route path="components" element={<React.Suspense fallback={<PageFallback />}><ComponentsIndex /></React.Suspense>} />
              <Route path="components/:slug" element={<React.Suspense fallback={<PageFallback />}><DocPage section="components" /></React.Suspense>} />
              <Route path=":slug" element={<React.Suspense fallback={<PageFallback />}><DocPage section="docs" /></React.Suspense>} />
            </Route>
            {import.meta.env.DEV && <Route path="dev/examples" element={<React.Suspense fallback={<PageFallback />}><DevExamples /></React.Suspense>} />}
            {import.meta.env.DEV && <Route path="dev/worst" element={<React.Suspense fallback={<PageFallback />}><DevWorst /></React.Suspense>} />}
            <Route path="*" element={<NotFound />} />
          </Routes></Recover>
        </main>
        <SiteFooter />
      </div>
      <Toaster />
      <ToastToaster />
    </TooltipProvider>
  )
}
