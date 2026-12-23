import { useCallback, useSyncExternalStore } from "react"

export type Corners = "round" | "square"
const KEY = "glaze:corners"
const listeners = new Set<() => void>()
const read = (): Corners => (document.documentElement.dataset.corners === "square" ? "square" : "round")

function apply(next: string | null) {
  if (next === "square") document.documentElement.dataset.corners = "square"
  else delete document.documentElement.dataset.corners
  listeners.forEach((notify) => notify())
}

// Chosen in one window, followed by the others: the blocks shown in frames are windows too.
if (typeof window !== "undefined") window.addEventListener("storage", (event) => event.key === KEY && apply(event.newValue))

/** Rounded or square corners, kept on <html> as data-corners and remembered. */
export function useCorners() {
  const corners = useSyncExternalStore(
    (notify) => {
      listeners.add(notify)
      return () => {
        listeners.delete(notify)
      }
    },
    read,
    () => "round" as Corners
  )
  const setCorners = useCallback((next: Corners) => {
    apply(next)
    try {
      localStorage.setItem(KEY, next)
    } catch {
      // private mode: the choice lasts for this visit
    }
  }, [])
  return { corners, setCorners }
}
