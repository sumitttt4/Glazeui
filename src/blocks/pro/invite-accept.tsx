import * as React from "react"
import { Clock01Icon, Tick02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"

import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarGroup } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"

type IconProps = { className?: string }
const icon = (svg: IconSvgElement) =>
  function Icon({ className }: IconProps) {
    return <HugeiconsIcon icon={svg} strokeWidth={1.8} className={cn("size-4", className)} aria-hidden />
  }
const ClockIcon = icon(Clock01Icon)
const CheckIcon = icon(Tick02Icon)

/**
 * Invite accept: the page an invitation link opens. Who asked you, to which workspace, as what,
 * and exactly what that role can and cannot do, before you say yes. Joining shows who else is
 * there; declining tells the person who asked.
 *
 * `loading` while the invite is checked, `error` an invite that has expired, with a way to ask for
 * a new one, `empty` an invite already used. The invite is made up at the top of the file.
 */

type BlockState = "ready" | "loading" | "empty" | "error"

const INVITE = {
  from: "Maya Chen", workspace: "Northwind", role: "Member", expires: "in 6 days",
  can: ["See every agent run and its steps", "Answer approvals sent to Support", "Create agents from templates"],
  cannot: ["Change billing or seats", "Connect new tools"],
  members: ["MC", "AR", "DO", "PS", "TB"],
}

function usePreviewState(): BlockState {
  const v = new URLSearchParams(window.location.search).get("state")
  return v === "loading" || v === "empty" || v === "error" ? v : "ready"
}

export function InviteAccept({ state = "ready" }: { state?: BlockState }) {
  const [phase, setPhase] = React.useState<"open" | "joining" | "joined" | "declined" | "asked">("open")
  React.useEffect(() => setPhase("open"), [state])

  const join = () => { setPhase("joining"); window.setTimeout(() => setPhase("joined"), 900) }

  return (
    <div data-pro className="flex min-h-svh items-center justify-center bg-background p-4">
      <div className="bg-card w-full max-w-md rounded-2xl border border-border p-7">
        {state === "loading" ? (
          <div aria-busy="true" aria-label="Checking the invite" className="space-y-4"><Skeleton className="size-11 rounded-full" /><Skeleton className="h-5 w-3/4" /><Skeleton className="h-3 w-1/2" /><Skeleton className="mt-6 h-28 w-full" /><Skeleton className="h-9 w-full" /></div>
        ) : state === "error" ? (
          <Message icon={<ClockIcon />} title="This invite has expired" body={`Invites last 7 days. ${INVITE.from} can send a new one, or we can ask for you.`}>
            {phase === "asked" ? <p role="status" className="text-[13px] text-muted-foreground">Asked. You'll get an email when {INVITE.from.split(" ")[0]} sends it.</p>
              : <Button className="w-full" onClick={() => setPhase("asked")}>Ask {INVITE.from.split(" ")[0]} for a new invite</Button>}
          </Message>
        ) : state === "empty" ? (
          <Message icon={<CheckIcon />} title="You've already joined" body={`This invite was used on Dec 12. You're a ${INVITE.role.toLowerCase()} of ${INVITE.workspace}.`}>
            <Button className="w-full">Open {INVITE.workspace}</Button>
          </Message>
        ) : phase === "joined" ? (
          <Message icon={<CheckIcon />} title={`Welcome to ${INVITE.workspace}`} body="These people are here already. Approvals for Support now reach you too.">
            <AvatarGroup className="justify-center">{INVITE.members.map((m) => <Person key={m} initials={m} />)}</AvatarGroup>
            <Button className="mt-5 w-full">Open the workspace</Button>
          </Message>
        ) : phase === "declined" ? (
          <Message icon={<span className="text-sm">✕</span>} title="Invite declined" body={`We let ${INVITE.from.split(" ")[0]} know. The link no longer works.`} />
        ) : (
          <>
            <div className="flex items-center gap-3">
              <Person initials="MC" large />
              <p className="text-[13.5px] text-muted-foreground"><span className="font-medium text-foreground">{INVITE.from}</span> invited you to join</p>
            </div>
            <h1 className="mt-4 text-2xl font-semibold tracking-tight">{INVITE.workspace}</h1>
            <p className="mt-1 text-[13px] text-muted-foreground">as a {INVITE.role.toLowerCase()} · expires {INVITE.expires}</p>

            <div className="mt-6 rounded-xl border border-border text-[13px]">
              <p className="border-b border-border px-4 py-2.5 text-xs font-medium text-muted-foreground">As a {INVITE.role.toLowerCase()} you can</p>
              <ul className="space-y-2 px-4 py-3">{INVITE.can.map((c) => <li key={c} className="flex gap-2"><CheckIcon className="mt-0.5 size-3.5 shrink-0" />{c}</li>)}</ul>
              <ul className="space-y-2 border-t border-border px-4 py-3 text-muted-foreground">{INVITE.cannot.map((c) => <li key={c} className="flex gap-2"><span aria-hidden className="w-3.5 shrink-0 text-center">–</span><span><span className="sr-only">Cannot: </span>{c}</span></li>)}</ul>
            </div>

            <div className="mt-6 flex gap-2">
              <Button className="flex-1" onClick={join} disabled={phase === "joining"}>{phase === "joining" ? <><Spinner />Joining</> : `Join ${INVITE.workspace}`}</Button>
              <Button variant="ghost" onClick={() => setPhase("declined")}>Decline</Button>
            </div>
            <p className="mt-4 text-center text-xs text-muted-foreground">Signed in as dana@northwind.example · <a href="#" className="underline underline-offset-2">Not you?</a></p>
          </>
        )}
      </div>
    </div>
  )
}

function Person({ initials, large }: { initials: string; large?: boolean }) {
  return <Avatar aria-hidden size={large ? "lg" : "default"} className={cn("ring-2 ring-card", large && "size-11")}><AvatarFallback className={cn("font-medium", large ? "text-sm" : "text-[11px]")}>{initials}</AvatarFallback></Avatar>
}

function Message({ icon, title, body, children }: { icon: React.ReactNode; title: string; body: string; children?: React.ReactNode }) {
  return (
    <div role="status" className="py-2 text-center">
      <span className="mx-auto grid size-10 place-items-center rounded-full bg-muted">{icon}</span>
      <h1 className="mt-4 text-lg font-semibold">{title}</h1>
      <p className="mx-auto mt-1 max-w-xs text-[13.5px] text-muted-foreground">{body}</p>
      {children && <div className="mt-6">{children}</div>}
    </div>
  )
}

export default function InviteAcceptBlock() {
  return <InviteAccept state={usePreviewState()} />
}
