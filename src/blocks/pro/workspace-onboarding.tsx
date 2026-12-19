import * as React from "react"
import { Tick02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Tag } from "@/components/ui/tag"
import { DEMO_MODELS } from "@/lib/demo-ai"

type IconProps = { className?: string }
const icon = (svg: IconSvgElement) =>
  function Icon({ className }: IconProps) {
    return <HugeiconsIcon icon={svg} strokeWidth={1.8} className={cn("size-4", className)} aria-hidden />
  }
const CheckIcon = icon(Tick02Icon)

/**
 * Workspace onboarding: three steps from a new account to a workspace the team can use. A name and
 * the address it lives at, the teammates to invite, and the model new agents start with.
 *
 * `loading` is the wait while the account is checked, `error` is the address already being taken,
 * with a free one offered in its place. Taken addresses and models are at the top of the file;
 * finishing would create the workspace where this one only shows that it is done.
 */

type BlockState = "ready" | "loading" | "error"

const TAKEN = ["acme", "glaze", "test"]
const STEPS = ["Workspace", "Teammates", "Model"] as const
const MODELS = DEMO_MODELS.slice(0, 3)

const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 32)
const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)

function usePreviewState(): BlockState {
  const v = new URLSearchParams(window.location.search).get("state")
  return v === "loading" || v === "error" ? v : "ready"
}

export function WorkspaceOnboarding({ state = "ready" }: { state?: BlockState }) {
  const [step, setStep] = React.useState(0)
  const [name, setName] = React.useState(state === "error" ? "Acme" : "")
  const [slug, setSlug] = React.useState(state === "error" ? "acme" : "")
  const [slugEdited, setSlugEdited] = React.useState(false)
  const [checked, setChecked] = React.useState(state === "error")
  const [emails, setEmails] = React.useState<string[]>(["maya@acme.example"])
  const [draft, setDraft] = React.useState("")
  const [model, setModel] = React.useState(MODELS[0].id)
  const [finished, setFinished] = React.useState(false)

  React.useEffect(() => {
    setStep(0); setFinished(false)
    setName(state === "error" ? "Acme" : ""); setSlug(state === "error" ? "acme" : ""); setChecked(state === "error")
  }, [state])

  const taken = checked && TAKEN.includes(slug)
  const suggestion = `${slug}-team`

  const onName = (v: string) => {
    setName(v)
    if (!slugEdited) setSlug(slugify(v))
    setChecked(false)
  }

  const next = () => {
    if (step === 0) {
      setChecked(true)
      if (TAKEN.includes(slug) || !slug) return
    }
    if (step === STEPS.length - 1) setFinished(true)
    else setStep(step + 1)
  }

  const addEmail = () => {
    const v = draft.trim().replace(/,$/, "")
    if (isEmail(v) && !emails.includes(v)) setEmails([...emails, v])
    if (isEmail(v)) setDraft("")
  }

  return (
    <div data-pro className="flex min-h-svh items-center justify-center bg-background p-4">
      <div className="bg-card w-full max-w-md rounded-xl border border-border p-6 md:p-8">
        {state === "loading" ? (
          <div aria-busy="true" aria-label="Loading" className="space-y-4">
            <Skeleton className="h-1.5 w-full" /><Skeleton className="mt-6 h-5 w-48" /><Skeleton className="h-3 w-64" />
            <Skeleton className="mt-6 h-9 w-full" /><Skeleton className="h-9 w-full" /><Skeleton className="mt-6 h-9 w-24 ml-auto" />
          </div>
        ) : finished ? (
          <div className="py-6 text-center">
            <span className="mx-auto grid size-10 place-items-center rounded-full bg-muted"><CheckIcon /></span>
            <h1 className="mt-4 text-lg font-semibold">{name || "Your workspace"} is ready</h1>
            <p className="mt-1 text-[13px] text-muted-foreground">
              glaze.app/{slug} · {emails.length} invite{emails.length === 1 ? "" : "s"} sent · {MODELS.find((m) => m.id === model)?.name}
            </p>
            <Button className="mt-6 w-full">Open workspace</Button>
          </div>
        ) : (
          <>
            <ol className="flex gap-1.5" aria-label="Progress">
              {STEPS.map((s, i) => (
                <li key={s} className="flex-1" aria-current={i === step ? "step" : undefined}>
                  <div className={cn("h-1 rounded-full", i <= step ? "bg-foreground/70" : "bg-muted")} />
                  <span className={cn("mt-2 block text-xs", i === step ? "text-foreground" : "text-muted-foreground")}>{s}</span>
                </li>
              ))}
            </ol>

            <form className="mt-7" onSubmit={(e) => { e.preventDefault(); next() }}>
              {step === 0 && (
                <fieldset className="space-y-4">
                  <legend className="text-lg font-semibold">Name your workspace</legend>
                  <p className="-mt-2 text-[13px] text-muted-foreground">Usually your company or team.</p>
                  <Field label="Name" id="ws-name">
                    <input id="ws-name" value={name} onChange={(e) => onName(e.target.value)} placeholder="Acme" className={inputClass} />
                  </Field>
                  <Field label="Address" id="ws-slug" error={taken ? `glaze.app/${slug} is taken.` : undefined}>
                    <div className={cn("flex items-center rounded-md border bg-background", taken ? "border-destructive" : "border-input")}>
                      <span className="pl-3 text-[13px] text-muted-foreground">glaze.app/</span>
                      <input
                        id="ws-slug"
                        value={slug}
                        aria-invalid={taken || undefined}
                        aria-describedby={taken ? "ws-slug-error" : undefined}
                        onChange={(e) => { setSlug(slugify(e.target.value)); setSlugEdited(true); setChecked(false) }}
                        className="h-9 min-w-0 flex-1 bg-transparent pr-3 text-[13.5px] outline-none"
                      />
                    </div>
                  </Field>
                  {taken && (
                    <button type="button" className="text-[13px] underline underline-offset-4" onClick={() => { setSlug(suggestion); setSlugEdited(true); setChecked(false) }}>
                      Use glaze.app/{suggestion}
                    </button>
                  )}
                </fieldset>
              )}

              {step === 1 && (
                <fieldset className="space-y-4">
                  <legend className="text-lg font-semibold">Invite your team</legend>
                  <p className="-mt-2 text-[13px] text-muted-foreground">They get an email with a link. You can skip this.</p>
                  <Field label="Email addresses" id="ws-emails">
                    <div className="flex min-h-9 flex-wrap items-center gap-1.5 rounded-md border border-input bg-background px-2 py-1.5">
                      {emails.map((e) => <Tag key={e} onRemove={() => setEmails(emails.filter((x) => x !== e))} removeLabel={`Remove ${e}`}>{e}</Tag>)}
                      <input
                        id="ws-emails"
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === "," || e.key === " ") { e.preventDefault(); addEmail() }
                          if (e.key === "Backspace" && !draft && emails.length) setEmails(emails.slice(0, -1))
                        }}
                        onBlur={addEmail}
                        placeholder={emails.length ? "" : "name@company.com"}
                        className="h-6 min-w-[8rem] flex-1 bg-transparent text-[13px] outline-none"
                      />
                    </div>
                  </Field>
                  <p className="text-xs text-muted-foreground">Press Enter after each address.</p>
                </fieldset>
              )}

              {step === 2 && (
                <fieldset className="space-y-3">
                  <legend className="text-lg font-semibold">Pick a default model</legend>
                  <p className="-mt-1 text-[13px] text-muted-foreground">New agents start with it. Any agent can change it later.</p>
                  <div role="radiogroup" aria-label="Default model" className="space-y-2 pt-1">
                    {MODELS.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        role="radio"
                        aria-checked={model === m.id}
                        onClick={() => setModel(m.id)}
                        className={cn("flex w-full items-start gap-3 rounded-lg border p-3 text-left transition-colors", model === m.id ? "border-foreground/40 bg-muted/50" : "border-border hover:bg-muted/40")}
                      >
                        <span className="mt-1 size-2 shrink-0 rounded-full" style={{ background: m.color }} aria-hidden />
                        <span className="min-w-0 flex-1">
                          <span className="block text-[13px] font-medium">{m.name}</span>
                          <span className="block text-xs text-muted-foreground">{m.description}</span>
                        </span>
                        {model === m.id && <CheckIcon className="mt-0.5 size-3.5" />}
                      </button>
                    ))}
                  </div>
                </fieldset>
              )}

              <div className="mt-8 flex items-center justify-between">
                {step > 0 ? <Button type="button" variant="ghost" onClick={() => setStep(step - 1)}>Back</Button> : <span />}
                <div className="flex gap-2">
                  {step === 1 && <Button type="button" variant="ghost" onClick={() => { setEmails([]); setStep(2) }}>Skip</Button>}
                  <Button type="submit" disabled={step === 0 && !slug}>{step === STEPS.length - 1 ? "Create workspace" : "Continue"}</Button>
                </div>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  )
}

const inputClass = "h-9 w-full rounded-md border border-input bg-background px-3 text-[13.5px] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

function Field({ label, id, error, children }: { label: string; id: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-[13px] font-medium">{label}</label>
      {children}
      {error && <p id={`${id}-error`} role="alert" className="text-xs text-destructive">{error}</p>}
    </div>
  )
}

export default function WorkspaceOnboardingBlock() {
  return <WorkspaceOnboarding state={usePreviewState()} />
}
