"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { Check, Copy } from "lucide-react"
import { Button } from "@/components/ui/button"
/** Two things in one place: the button keeps its width while one turns into the other. */
function Swap({ on, a, b }: { on: boolean; a: ReactNode; b: ReactNode }) {
  const side = "col-start-1 row-start-1 grid place-items-center transition-[opacity,scale,filter] duration-200 ease-out"
  const away = "scale-75 opacity-0 blur-[2px]"
  return (
    <span data-on={on || undefined} className="group/swap grid">
      <span aria-hidden={on} className={`${side} ${on ? away : ""}`}>{a}</span>
      <span aria-hidden={!on} className={`${side} ${on ? "" : away}`}>{b}</span>
    </span>
  )
}

/** Success follows an actual clipboard write; errors leave selectable source visible. */
export function CopySnippet({ code, label = "Code snippet" }: { code: string; label?: string }) {
  const [state, setState] = useState<"idle" | "copying" | "copied" | "error">("idle")
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const mounted = useRef(true)
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; clearTimeout(timer.current) } }, [])
  async function copy() { clearTimeout(timer.current); setState("copying"); try { await navigator.clipboard.writeText(code); if (!mounted.current) return; setState("copied"); timer.current = setTimeout(() => setState("idle"), 2400) } catch { if (mounted.current) setState("error") } }
  return <div data-slot="copy-snippet"><div><span>{label}</span><Button variant="secondary" size="sm" disabled={state === "copying"} onClick={copy}><Swap on={state === "copied"} a={<Copy />} b={<Check className="[&_path]:[stroke-dasharray:24] [&_path]:transition-[stroke-dashoffset] [&_path]:duration-300 [&_path]:[stroke-dashoffset:24] group-data-on/swap:[&_path]:[stroke-dashoffset:0]" />} /><Swap on={state === "copied"} a="Copy" b="Copied" /></Button></div><pre tabIndex={0} aria-label={label}><code>{code}</code></pre><p role="status" className={state === "error" ? "" : "sr-only"}>{state === "error" ? "Clipboard unavailable. Select and copy the code above." : state === "copied" ? "Copied to clipboard." : ""}</p></div>
}
