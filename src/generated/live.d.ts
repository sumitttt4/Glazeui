import type { ComponentType } from "react"
export type PreviewProps = {
  items?: string[]
  shortcutScope?: string
  state: "ready" | "loading" | "empty" | "error" | "success" | "disabled"
  onRetry: () => void
  onAction: (value: string) => Promise<void>
  respond: (input: string, model: string) => Promise<string>
  listen: (emit: (line: string) => void) => Promise<() => void>
  subscribe: (emit: (line: string) => void) => () => void
  issue: () => Promise<{ id: string; secret: string }>
  revoke: () => Promise<void>
}
declare const previews: Record<string, ComponentType<PreviewProps>>
export default previews
