import * as React from "react"

import { GlazeMark } from "@/site/logo"
import { AgentApprovals } from "@/blocks/pro/agent-approvals"
import { EvalResults } from "@/blocks/pro/eval-results"
import { Checkout } from "@/blocks/pro/checkout"
import { ToolPermissions } from "@/blocks/pro/tool-permissions"
import { UsageMeters } from "@/blocks/pro/usage-meters"
import { InviteAccept } from "@/blocks/pro/invite-accept"

/*
 * Development only (/dev/posts?n=approvals&format=wide|tall): Glaze Pro sneak-peek posts.
 *
 * Each post is a real Pro block laid on a tilted plane, with a band of focus across it:
 * the scene is drawn twice, once blurred, once sharp and masked to the band. Type stays
 * small and plain; one accent per post, and only as light, never as fill.
 * scripts: posts/render.cjs screenshots every post in both formats.
 */

type Format = "wide" | "tall"
const SIZE: Record<Format, { w: number; h: number }> = { wide: { w: 2000, h: 1125 }, tall: { w: 1080, h: 1350 } }

type Post = {
  title: string[]
  sub: string
  /** The light that falls on the plane, as an rgb triplet. Kept dim. */
  glow: string
  /** Where the focus band sits, as a CSS mask in screen space. */
  focus: Record<Format, string>
  scene: (f: Format) => React.ReactNode
  /** Text in the top or the bottom of the post. */
  text?: "top" | "bottom"
}

/** A block in a window, cut free of its page height. */
function Frame({ width, children, className }: { width: number; children: React.ReactNode; className?: string }) {
  return (
    <div
      className={"overflow-hidden rounded-[22px] border border-black/10 bg-background text-foreground shadow-[0_60px_120px_-30px_rgba(0,0,0,.9)] [&>div]:!min-h-0 " + (className ?? "")}
      style={{ width }}
    >
      {children}
    </div>
  )
}

/** A tilted plane centred on a point of the post. */
function Plane({ x, y, rx, ry, rz, scale = 1, children }: { x: string; y: string; rx: number; ry: number; rz: number; scale?: number; children: React.ReactNode }) {
  return (
    <div className="absolute" style={{ left: x, top: y, perspective: 2400 }}>
      <div style={{ transform: `translate(-50%,-50%) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${scale})`, transformStyle: "preserve-3d" }}>
        {children}
      </div>
    </div>
  )
}

const band = (angle: number, at: number, half: number) =>
  `linear-gradient(${angle}deg, transparent ${at - half - 14}%, #000 ${at - half}%, #000 ${at + half}%, transparent ${at + half + 14}%)`

const POSTS: Record<string, Post> = {
  cover: {
    title: ["Glaze Pro.", "Whole screens, every state."],
    sub: "A sneak peek. More soon.",
    glow: "120 130 255",
    focus: { wide: band(100, 52, 12), tall: band(170, 58, 5) },
    scene: (f) => (
      <>
        <Plane x={f === "wide" ? "62%" : "54%"} y={f === "wide" ? "62%" : "60%"} rx={34} ry={-6} rz={-18} scale={f === "wide" ? 0.98 : 0.78}>
          <Frame width={1280}><UsageMeters /></Frame>
        </Plane>
      </>
    ),
  },
  approvals: {
    title: ["Nothing risky runs", "without a yes."],
    sub: "Approvals, with the exact call in front of you.",
    glow: "255 190 120",
    focus: { wide: band(90, 60, 10), tall: band(180, 62, 5) },
    scene: (f) => (
      <Plane x={f === "wide" ? "64%" : "54%"} y={f === "wide" ? "60%" : "60%"} rx={30} ry={8} rz={-14} scale={f === "wide" ? 1.2 : 0.9}>
        <Frame width={1180}><AgentApprovals /></Frame>
      </Plane>
    ),
  },
  states: {
    title: ["Loading. Empty.", "Error. Ready."],
    sub: "Every Pro block ships all four.",
    glow: "150 200 190",
    focus: { wide: band(90, 72, 8), tall: band(180, 80, 8) },
    scene: (f) => {
      const states = ["loading", "empty", "error", "ready"] as const
      return states.map((s, i) => (
        <Plane
          key={s}
          x={f === "wide" ? `${30 + i * 17}%` : `${26 + i * 16}%`}
          y={f === "wide" ? `${40 + i * 10}%` : `${44 + i * 12}%`}
          rx={38}
          ry={0}
          rz={-28}
          scale={f === "wide" ? 1 : 0.8}
        >
          <Frame width={560}><InviteAccept state={s} /></Frame>
        </Plane>
      ))
    },
    text: "top",
  },
  eval: {
    title: ["See what got worse", "before your users do."],
    sub: "Eval runs, with the old answer beside the new.",
    glow: "255 140 150",
    focus: { wide: band(95, 58, 11), tall: band(175, 60, 5) },
    scene: (f) => (
      <Plane x={f === "wide" ? "62%" : "52%"} y={f === "wide" ? "58%" : "58%"} rx={28} ry={-10} rz={12} scale={f === "wide" ? 1.2 : 0.92}>
        <Frame width={1100}><EvalResults /></Frame>
      </Plane>
    ),
  },
  permissions: {
    title: ["Allow. Ask. Never."],
    sub: "Per agent, per tool. One table.",
    glow: "130 170 255",
    focus: { wide: band(92, 46, 10), tall: band(180, 56, 5) },
    scene: (f) => (
      <Plane x={f === "wide" ? "62%" : "52%"} y={f === "wide" ? "56%" : "58%"} rx={40} ry={0} rz={-30} scale={f === "wide" ? 1.25 : 0.95}>
        <Frame width={1180}><ToolPermissions /></Frame>
      </Plane>
    ),
    text: "top",
  },
  checkout: {
    title: ["From plan to paid,", "on one page."],
    sub: "Seats, credits and tax, worked out as you type.",
    glow: "230 200 150",
    focus: { wide: band(88, 58, 12), tall: band(180, 62, 5) },
    scene: (f) => (
      <Plane x={f === "wide" ? "64%" : "54%"} y={f === "wide" ? "58%" : "58%"} rx={30} ry={12} rz={-10} scale={f === "wide" ? 1.15 : 0.92}>
        <Frame width={1100}><Checkout /></Frame>
      </Plane>
    ),
  },
}

export const POST_IDS = Object.keys(POSTS)

export default function DevPosts() {
  const params = new URLSearchParams(window.location.search)
  const post = POSTS[params.get("n") ?? "cover"] ?? POSTS.cover
  const format: Format = params.get("format") === "tall" ? "tall" : "wide"
  const { w, h } = SIZE[format]
  const wide = format === "wide"

  React.useLayoutEffect(() => {
    // The blocks stay in their light theme: a lit panel on a dark ground.
    document.documentElement.classList.remove("dark")
    document.body.style.margin = "0"
    document.body.style.background = "#060708"
  }, [])

  const scene = post.scene(format)
  const textTop = (post.text ?? (wide ? "top" : "top")) === "top"

  return (
    <div
      data-post
      className="font-sans relative isolate overflow-hidden text-white antialiased"
      style={{ width: w, height: h, background: "#060708" }}
    >
      {/* Light falling on the plane, dim and wide. */}
      <div
        className="absolute inset-0 -z-10"
        style={{
          background: `radial-gradient(60% 55% at ${wide ? "66% 62%" : "55% 68%"}, rgb(${post.glow} / .16), transparent 70%), radial-gradient(40% 30% at 12% 8%, rgb(255 255 255 / .04), transparent 70%)`,
        }}
      />

      {/* The scene, out of focus. */}
      <div className="pointer-events-none absolute inset-0" style={{ filter: "blur(6px) brightness(.72)" }} aria-hidden>
        {scene}
      </div>
      {/* The scene again, sharp inside the band. */}
      <div className="pointer-events-none absolute inset-0" style={{ maskImage: post.focus[format], WebkitMaskImage: post.focus[format] }}>
        <div className="absolute inset-0" style={{ filter: "brightness(.94)" }}>{scene}</div>
      </div>

      {/* Fade the scene into the ground at the text's edge, so type sits on black. */}
      <div
        className="absolute inset-x-0 h-[40%]"
        style={{
          [textTop ? "top" : "bottom"]: 0,
          background: `linear-gradient(${textTop ? "180deg" : "0deg"}, #060708 18%, rgb(6 7 8 / .7) 55%, transparent)`,
        }}
      />
      <div
        className="absolute inset-0"
        style={{ background: "radial-gradient(120% 90% at 50% 50%, transparent 55%, rgb(0 0 0 / .65))" }}
      />

      <div
        className="absolute"
        style={{
          left: wide ? 120 : 80,
          right: wide ? 120 : 80,
          [textTop ? "top" : "bottom"]: wide ? 110 : 96,
        }}
      >
        <h1
          className="font-display text-white"
          style={{ fontSize: wide ? 76 : 64, lineHeight: 1.04, letterSpacing: "-0.04em", fontWeight: 600 }}
        >
          {post.title.map((line) => (
            <span key={line} className="block">{line}</span>
          ))}
        </h1>
        <p className="mt-6 text-white/50" style={{ fontSize: wide ? 30 : 27, letterSpacing: "-0.01em" }}>
          {post.sub}
        </p>
      </div>

      <div className="absolute flex items-center gap-3 text-white/70" style={{ right: wide ? 110 : 72, bottom: wide ? 90 : 72 }}>
        <span style={{ fontSize: wide ? 22 : 20, letterSpacing: "-0.01em" }}>Glaze Pro</span>
        <GlazeMark className={wide ? "size-9" : "size-8"} />
      </div>
    </div>
  )
}
