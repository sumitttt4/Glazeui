import * as React from "react"

import { Button } from "@/components/ui/button"

const RELOADED = "glaze-reloaded"
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

/** True once a minute at most, so a file that is really gone can't reload the page for ever. */
function mayReload() {
  try {
    if (Date.now() - Number(sessionStorage.getItem(RELOADED)) < 60_000) return false
    sessionStorage.setItem(RELOADED, String(Date.now()))
    return navigator.onLine
  } catch {
    return false
  }
}

/**
 * This page is from an earlier release and can't get all of its files. It is left as it is, because
 * someone is reading it; the next link they follow is loaded from the site instead of by the app.
 */
let behind = false
if (typeof window !== "undefined")
  window.addEventListener("click", (event) => {
    if (behind && event.target instanceof Element && event.target.closest("a[href]")) event.stopPropagation()
  }, true)

/**
 * A file of the site, for when it does not arrive. A dropped connection gets two more tries, and a part of
 * a page goes on trying for a while: in the first minute of a release some servers do not have its files yet. After that
 * a part of the page is simply missing: it never loads the page again under someone who is reading it.
 * `page` is for a page that was just asked for, where loading it afresh is what a link does anyway.
 */
export async function arrive<T>(load: () => Promise<T>, page = false): Promise<T> {
  for (const pause of page ? [400, 1500] : [400, 1500, 4000, 8000, 15_000]) {
    try {
      return await load()
    } catch (error) {
      if (typeof window === "undefined" || (pause > 1500 && !navigator.onLine)) throw error
      await wait(pause)
    }
  }
  try {
    return await load()
  } catch (error) {
    behind = navigator.onLine
    if (!page || !mayReload()) throw error
    window.location.reload()
    return new Promise<never>(() => {})
  }
}

/** React.lazy for a part of the site, which waits for its file as `arrive` does. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const later = <T extends React.ComponentType<any>>(load: () => Promise<{ default: T }>, page = false) => React.lazy(() => arrive(load, page))

/** Says so where a part could not be shown, in place of an empty page. A new address (`at`) is a
 * fresh start; `quiet` leaves a small part out without a word. */
export class Recover extends React.Component<{ children: React.ReactNode; at?: string; quiet?: boolean }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidUpdate(before: { at?: string }) {
    if (this.state.failed && before.at !== this.props.at) this.setState({ failed: false })
  }
  render() {
    if (!this.state.failed) return this.props.children
    if (this.props.quiet) return null
    return (
      <div role="alert" className="flex min-h-80 flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
        <p className="text-muted-foreground max-w-sm text-sm text-pretty">This part of the page did not load. Check your connection, then try again.</p>
        <Button variant="outline" onClick={() => window.location.reload()}>Try again</Button>
      </div>
    )
  }
}
