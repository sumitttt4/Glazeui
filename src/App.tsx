import * as React from "react"
import { Navigate, Route, Routes, useLocation } from "react-router-dom"

import { Toaster } from "@/components/ui/sonner"
import { Toaster as ToastToaster } from "@/components/ui/toast"
import { TooltipProvider } from "@/components/ui/tooltip"
import Library from "@/pages/library"
import { SiteFooter } from "@/site/site-footer"
import { ACCENT_KEY, applyAccent } from "@/site/accent"
import { SiteHeader } from "@/site/site-header"

const Collection = React.lazy(() => import("@/pages/collection"))
const Pro = React.lazy(() => import("@/pages/pro"))
const DocsLayout = React.lazy(() => import("@/site/docs").then((m) => ({ default: m.DocsLayout })))
const DocPage = React.lazy(() => import("@/site/docs").then((m) => ({ default: m.DocPage })))
const ComponentsIndex = React.lazy(() => import("@/site/docs").then((m) => ({ default: m.ComponentsIndex })))
const DevBanner = React.lazy(() => import("@/pages/dev-banner").then((m) => ({ default: m.DevBanner })))
const DevExamples = React.lazy(() => import("@/pages/dev-examples").then((m) => ({ default: m.DevExamples })))
const DevWorst = React.lazy(() => import("@/pages/dev-worst"))
const DevLaunch = React.lazy(() => import("@/pages/dev-launch"))
const DevPosts = React.lazy(() => import("@/pages/dev-posts"))
// Concept studies for a future finish: a page of its own, fetched only when visited.
const LightStudies = React.lazy(() => import("@/studies/light/page"))
// The blocks carry their own source to show it: fetched with the Blocks page, not with every page.
const Blocks = React.lazy(() => import("@/pages/blocks").then((page) => ({ default: page.Blocks })))
const BlockView = React.lazy(() => import("@/pages/blocks").then((page) => ({ default: page.BlockView })))

function PageFallback() {
  return <div className="min-h-svh flex-1" aria-hidden="true" />
}

/** A new page starts at its top, unless the link was to a place on it. */
function ScrollToTop() {
  const { pathname, hash } = useLocation()
  React.useEffect(() => {
    if (!hash) window.scrollTo(0, 0)
  }, [pathname, hash])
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
  // Glaze Pro sneak-peek posts, screenshotted by posts/render.cjs.
  if (import.meta.env.DEV && pathname === "/dev/posts") return <React.Suspense fallback={null}><DevPosts /></React.Suspense>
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
      <ScrollToTop />
      <div data-slot="layout" className="group/layout relative z-10 flex min-h-svh flex-col">
        <SiteHeader />
        <main className="flex min-h-0 flex-1 flex-col">
          <Routes>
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
            <Route path="docs" element={<React.Suspense fallback={<PageFallback />}><DocsLayout /></React.Suspense>}>
              <Route index element={<React.Suspense fallback={<PageFallback />}><DocPage section="docs" /></React.Suspense>} />
              <Route path="components" element={<React.Suspense fallback={<PageFallback />}><ComponentsIndex /></React.Suspense>} />
              <Route path="components/:slug" element={<React.Suspense fallback={<PageFallback />}><DocPage section="components" /></React.Suspense>} />
              <Route path=":slug" element={<React.Suspense fallback={<PageFallback />}><DocPage section="docs" /></React.Suspense>} />
            </Route>
            {import.meta.env.DEV && <Route path="dev/examples" element={<React.Suspense fallback={<PageFallback />}><DevExamples /></React.Suspense>} />}
            {import.meta.env.DEV && <Route path="dev/worst" element={<React.Suspense fallback={<PageFallback />}><DevWorst /></React.Suspense>} />}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <SiteFooter />
      </div>
      <Toaster />
      <ToastToaster />
    </TooltipProvider>
  )
}
