import * as React from "react"
import { Link } from "react-router-dom"

import { cn } from "@/lib/utils"

/** A free component in its tile, with its name leading to its page. */
export function Tile({ slug, name, className, flush, children }: { slug: string; name: string; className?: string; flush?: boolean; children: React.ReactNode }) {
  return (
    <div className={cn("bg-card ring-border flex min-w-0 flex-col rounded-[22px] ring-1", className)}>
      <div className={cn("flex min-h-0 flex-1 flex-col items-center justify-center *:min-w-0", flush ? "px-4 pt-4 sm:px-6 sm:pt-6" : "px-4 pt-7 pb-2 sm:px-5 sm:pt-8")}>{children}</div>
      <Link to={`/components?component=${slug}`} className="text-foreground/70 hover:text-foreground self-start rounded-md px-4 pt-2 pb-4 text-[13px] transition-colors sm:px-5">
        {name}
      </Link>
    </div>
  )
}
