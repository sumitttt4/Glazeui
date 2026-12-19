import * as React from "react"
import { Search01Icon, UserAdd01Icon, UserGroupIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"

import { cn } from "@/lib/utils"
import { AnimatedNumber } from "@/components/ui/animated-number"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"

type IconProps = { className?: string }
const icon = (svg: IconSvgElement) =>
  function Icon({ className }: IconProps) {
    return <HugeiconsIcon icon={svg} strokeWidth={1.6} className={cn("size-4", className)} aria-hidden />
  }
const AddIcon = icon(UserAdd01Icon)
const GroupIcon = icon(UserGroupIcon)
const SearchIcon = icon(Search01Icon)

/**
 * Team members: who is in the workspace and what they can do. Seats used against the plan, an
 * invite field, a search, and a row per person with a pastel avatar, their role (changeable) and
 * when they were last seen. Pending invites sit in the same list, marked so they can be resent.
 *
 * `loading` while members are fetched, `empty` for a workspace of one, `error` when the seat limit
 * stops an invite. People are at the top of the file.
 */

type BlockState = "ready" | "loading" | "empty" | "error"
type Tone = "iris" | "fern" | "clay" | "sun" | "ocean"
type Role = "Owner" | "Admin" | "Member" | "Viewer"

type Person = { name: string; email: string; role: Role; seen: string; tone: Tone; pending?: boolean }

const PEOPLE: Person[] = [
  { name: "Alex Rivera", email: "alex@acme.example", role: "Owner", seen: "Now", tone: "iris" },
  { name: "Maya Chen", email: "maya@acme.example", role: "Admin", seen: "12m ago", tone: "fern" },
  { name: "Daniel Okafor", email: "daniel@acme.example", role: "Member", seen: "2h ago", tone: "ocean" },
  { name: "Priya Shah", email: "priya@acme.example", role: "Member", seen: "Yesterday", tone: "clay" },
  { name: "Tom Becker", email: "tom@acme.example", role: "Viewer", seen: "Dec 9", tone: "sun" },
  { name: "", email: "lena@acme.example", role: "Member", seen: "Sent 2d ago", tone: "iris", pending: true },
]
const SEATS = 6
const ROLE_TONE: Record<Role, Tone | null> = { Owner: null, Admin: null, Member: null, Viewer: null }

function usePreviewState(): BlockState {
  const v = new URLSearchParams(window.location.search).get("state")
  return v === "loading" || v === "empty" || v === "error" ? v : "ready"
}

export function TeamMembers({ state = "ready" }: { state?: BlockState }) {
  const [people, setPeople] = React.useState(state === "empty" ? PEOPLE.slice(0, 1) : PEOPLE)
  const [q, setQ] = React.useState("")
  const [invite, setInvite] = React.useState(state === "error" ? "omar@acme.example" : "")
  const [blocked, setBlocked] = React.useState(state === "error")
  React.useEffect(() => {
    setPeople(state === "empty" ? PEOPLE.slice(0, 1) : PEOPLE); setInvite(state === "error" ? "omar@acme.example" : ""); setBlocked(state === "error")
  }, [state])

  const used = people.length
  const shown = people.filter((p) => `${p.name} ${p.email}`.toLowerCase().includes(q.toLowerCase()))

  const send = (e: React.FormEvent) => {
    e.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(invite)) return
    if (used >= SEATS) return setBlocked(true)
    setPeople([...people, { name: "", email: invite, role: "Member", seen: "Sent just now", tone: "fern", pending: true }])
    setInvite("")
  }

  return (
    <div data-pro className="min-h-svh bg-background p-4 md:p-8">
      <div className="mx-auto max-w-3xl">
        <header className="flex flex-wrap items-end gap-4">
          <div className="mr-auto">
            <h1 className="text-xl font-semibold tracking-tight">Members</h1>
            <p className="mt-1 text-[13px] text-muted-foreground">People who can see runs, answer approvals and change agents.</p>
          </div>
          {state !== "loading" && (
            <div className="w-44 text-xs">
              <div className="flex justify-between text-muted-foreground"><span>Seats</span><span className="tabular-nums"><AnimatedNumber value={used} /> of {SEATS}</span></div>
              <div className="mt-1.5 flex gap-0.5">
                {Array.from({ length: SEATS }, (_, i) => <span key={i} data-tone="sun" className={cn("h-1.5 flex-1 rounded-full", i >= used ? "bg-muted" : used >= SEATS ? "bg-(--tone-solid)" : "bg-foreground/45")} />)}
              </div>
            </div>
          )}
        </header>

        <form onSubmit={send} className="mt-6 flex gap-2">
          <label htmlFor="tm-invite" className="sr-only">Invite by email</label>
          <input id="tm-invite" type="email" value={invite} onChange={(e) => { setInvite(e.target.value); setBlocked(false) }} placeholder="Invite by email" className="h-9 min-w-0 flex-1 rounded-md border border-input bg-background px-3 text-[13.5px] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50" />
          <Button type="submit" disabled={state === "loading"}><AddIcon data-icon="inline-start" />Invite</Button>
        </form>
        {blocked && (
          <div role="alert" data-tone="sun" className="cw-tone-soft mt-3 flex flex-wrap items-center gap-3 rounded-lg border px-4 py-3 text-[13px]">
            <span className="flex-1">All {SEATS} seats are taken. Add a seat for $19 a month, or remove someone first.</span>
            <Button size="xs" variant="outline" data-tone="sun">Add a seat</Button>
          </div>
        )}

        <section aria-label="People" className="bg-card mt-5 rounded-xl border border-border">
          {state === "loading" ? (
            <div aria-busy="true" className="divide-y divide-border">{Array.from({ length: 5 }, (_, i) => <div key={i} className="flex items-center gap-3 p-4"><Skeleton className="size-8 rounded-full" /><div className="flex-1 space-y-1.5"><Skeleton className="h-3 w-32" /><Skeleton className="h-3 w-44" /></div><Skeleton className="h-7 w-24" /></div>)}</div>
          ) : people.length === 1 ? (
            <>
              <Row person={people[0]} onRole={() => {}} />
              <Empty className="border-t border-border py-12">
                <EmptyHeader>
                  <EmptyMedia variant="icon"><GroupIcon /></EmptyMedia>
                  <EmptyTitle>Just you so far</EmptyTitle>
                  <EmptyDescription>Invite someone to share approvals, so nothing waits on one person.</EmptyDescription>
                </EmptyHeader>
                <EmptyContent><Button variant="outline" onClick={() => document.getElementById("tm-invite")?.focus()}>Invite a teammate</Button></EmptyContent>
              </Empty>
            </>
          ) : (
            <>
              <label className="flex h-11 items-center gap-2 border-b border-border px-4">
                <SearchIcon className="size-3.5 text-muted-foreground" /><span className="sr-only">Search members</span>
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${people.length} people`} className="min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-muted-foreground" />
              </label>
              <ul className="divide-y divide-border">
                {shown.map((p) => (
                  <li key={p.email}><Row person={p} onRole={(role) => setPeople(people.map((x) => (x.email === p.email ? { ...x, role } : x)))} /></li>
                ))}
                {!shown.length && <li className="px-4 py-6 text-center text-[13px] text-muted-foreground">No one matches “{q}”.</li>}
              </ul>
            </>
          )}
        </section>
      </div>
    </div>
  )
}

function Row({ person: p, onRole }: { person: Person; onRole: (r: Role) => void }) {
  const initials = p.name ? p.name.split(" ").map((s) => s[0]).join("") : p.email[0].toUpperCase()
  const tone = ROLE_TONE[p.role]
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <Avatar aria-hidden className={cn(p.pending && "after:border-dashed")}>
        <AvatarFallback className={cn("text-[11px] font-medium", p.pending ? "bg-transparent" : "text-foreground")}>{initials}</AvatarFallback>
      </Avatar>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2 text-[13.5px] font-medium">
          {p.name || p.email}
          {p.pending && <span className="rounded-full border border-dashed border-border px-1.5 py-px text-[10.5px] font-normal text-muted-foreground">Invited</span>}
        </span>
        <span className="block truncate text-xs text-muted-foreground">{p.name ? p.email : "Hasn't joined yet"}</span>
      </span>
      <span className="hidden w-24 text-right text-xs text-muted-foreground sm:block">{p.seen}</span>
      {p.role === "Owner" ? (
        <span className="w-24 rounded-md bg-muted px-2 py-1 text-center text-xs font-medium">Owner</span>
      ) : (
        <>
          <label htmlFor={`role-${p.email}`} className="sr-only">Role for {p.name || p.email}</label>
          <select id={`role-${p.email}`} value={p.role} onChange={(e) => onRole(e.target.value as Role)}
            data-tone={tone ?? undefined}
            className={cn("h-7 w-24 rounded-md border px-2 text-xs outline-none focus-visible:ring-3 focus-visible:ring-ring/50", tone ? "cw-tone-soft font-medium" : "border-border bg-background")}>
            {(["Admin", "Member", "Viewer"] as const).map((r) => <option key={r}>{r}</option>)}
          </select>
        </>
      )}
    </div>
  )
}

export default function TeamMembersBlock() {
  return <TeamMembers state={usePreviewState()} />
}
