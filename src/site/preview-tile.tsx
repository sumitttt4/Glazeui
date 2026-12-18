import * as React from "react"

import { cn } from "@/lib/utils"
import { LIGHT_STAGES, type LightStage } from "@/studies/light/stages"

/**
 * A small framed preview: colour lives inside the frame, the page around it stays neutral.
 * The caption row names it and says whether it is free or Pro.
 */
export function PreviewTile({
  title,
  note,
  tier,
  swatch,
  className,
  children,
}: {
  title: string
  note?: string
  tier?: "Free" | "Pro"
  swatch?: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <figure className={cn("bg-card flex min-w-0 flex-col overflow-hidden rounded-2xl", className)}>
      <div className="relative min-h-0 flex-1 overflow-hidden">{children}</div>
      <figcaption className="border-border flex items-center justify-between gap-3 border-t px-3.5 py-2.5 text-xs">
        <span className="min-w-0 truncate">
          <span className="font-medium">{title}</span>
          {note && <span className="text-muted-foreground"> {note}</span>}
        </span>
        <span className="text-muted-foreground flex shrink-0 items-center gap-1.5">
          {swatch && <span aria-hidden className="size-2 rounded-[3px]" style={{ background: swatch }} />}
          {tier && <span className={cn("rounded-md px-1.5 py-0.5 text-[11px] font-medium", tier === "Pro" ? "bg-foreground text-background" : "bg-muted")}>{tier}</span>}
        </span>
      </figcaption>
    </figure>
  )
}

/** A light study as a preview tile: the art still, in a frame. */
export function StudyTile({ slug, tier, className, children }: { slug: LightStage["slug"]; tier?: "Free" | "Pro"; className?: string; children?: React.ReactNode }) {
  const study = LIGHT_STAGES.find((s) => s.slug === slug)!
  return (
    <PreviewTile title={study.name} note={study.note} tier={tier} swatch={study.accent} className={className}>
      <div aria-hidden className="absolute inset-0">
        <study.Art still className="size-full" />
      </div>
      {children}
    </PreviewTile>
  )
}
