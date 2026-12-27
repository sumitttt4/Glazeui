import { useSyncExternalStore } from "react"

const never = () => () => {}

/**
 * False in the HTML that scripts/build-pages.mjs draws and while React takes that HTML over, true
 * right after. For what depends on the day, the visitor's country or chance: those would not match.
 */
export const useInBrowser = () => useSyncExternalStore(never, () => true, () => false)
