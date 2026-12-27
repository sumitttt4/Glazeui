import { Link } from "react-router-dom"

import { buttonVariants } from "@/components/ui/button"

/** An address that leads nowhere. The Worker sends it with a 404, so search engines leave it out. */
export function NotFound() {
  return (
    <div className="container flex flex-1 flex-col items-center justify-center py-24 text-center">
      <h1 className="font-display text-4xl text-balance sm:text-5xl">This page isn't here.</h1>
      <p className="text-muted-foreground mt-4 max-w-md text-[17px] leading-relaxed text-pretty">The address may have a typo, or the page has moved. Everything on the site is under one of these.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/components" data-slot="button" data-variant="default" className={buttonVariants({ size: "lg" })}>Components</Link>
        <Link to="/blocks" data-slot="button" data-variant="outline" className={buttonVariants({ variant: "outline", size: "lg" })}>Blocks</Link>
        <Link to="/docs" data-slot="button" data-variant="outline" className={buttonVariants({ variant: "outline", size: "lg" })}>Docs</Link>
      </div>
    </div>
  )
}
