"use client"

import * as React from "react"
import { CheckIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"

type PasswordRule = {
  /** What is still missing, or nothing once the rule is met. */
  missing: (value: string) => string | undefined
}

/** Length is what makes a password hard to guess, so it is the only rule unless you add some. */
const atLeast = (length: number): PasswordRule => ({
  missing: (value) => {
    const left = length - [...value].length
    if (left <= 0) return undefined
    return left === length ? `At least ${length} characters` : `${left} more ${left === 1 ? "character" : "characters"}`
  },
})
const newPassword = [atLeast(12)]

/**
 * A password, with one line under it that always says the next thing it needs, and nothing else.
 * It says when Caps Lock is on, and showing the password keeps your place in it. For signing in,
 * pass `rules={[]}` and `autoComplete="current-password"`.
 */
function PasswordField({
  label = "Password",
  rules = newPassword,
  ready = "Good to go",
  error,
  defaultValue = "",
  onValueChange,
  autoComplete = "new-password",
  id,
  className,
  ...props
}: Omit<React.ComponentProps<"input">, "value" | "type" | "defaultValue"> & {
  label?: React.ReactNode
  rules?: PasswordRule[]
  /** Said once every rule is met. */
  ready?: string
  /** From your server, say. Shown in place of the rules. */
  error?: string
  defaultValue?: string
  onValueChange?: (value: string, ready: boolean) => void
}) {
  const own = React.useId()
  const field = id ?? own
  const [value, setValue] = React.useState(defaultValue)
  const [shown, setShown] = React.useState(false)
  const [caps, setCaps] = React.useState(false)
  const [left, setLeft] = React.useState(false)
  const input = React.useRef<HTMLInputElement>(null)
  const place = React.useRef<[number, number] | null>(null)

  // Browsers drop the caret when the field changes kind.
  React.useLayoutEffect(() => {
    if (place.current) input.current?.setSelectionRange(...place.current)
    place.current = null
  }, [shown])

  const next = (text: string) => rules.map((rule) => rule.missing(text)).find(Boolean)
  const missing = next(value)
  const wrong = Boolean(error || (left && value && missing))
  const met = rules.length > 0 && value !== "" && !missing
  const line = error ?? missing ?? (met ? ready : undefined)

  return (
    <div data-slot="password-field" className={cn("grid w-full gap-2", className)}>
      <label htmlFor={field} className="w-fit text-sm font-medium">{label}</label>
      <InputGroup className="h-9">
        <InputGroupInput
          ref={input}
          id={field}
          type={shown ? "text" : "password"}
          autoComplete={autoComplete}
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          aria-invalid={wrong || undefined}
          aria-describedby={`${field}-line`}
          value={value}
          onChange={(event) => {
            setValue(event.target.value)
            setLeft(false)
            onValueChange?.(event.target.value, !next(event.target.value))
          }}
          onKeyDown={(event) => setCaps(event.getModifierState("CapsLock"))}
          onKeyUp={(event) => setCaps(event.getModifierState("CapsLock"))}
          onBlur={() => {
            setLeft(true)
            setCaps(false)
          }}
          {...props}
        />
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            aria-label={shown ? "Hide password" : "Show password"}
            aria-controls={field}
            // The field keeps the focus, so its keyboard stays up on a phone.
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              const el = input.current
              if (el && document.activeElement === el) place.current = [el.selectionStart ?? value.length, el.selectionEnd ?? value.length]
              setShown((now) => !now)
            }}
          >
            {/* Both words are there, so the button keeps its width. */}
            <span aria-hidden className="grid *:col-start-1 *:row-start-1">
              <span className={cn(shown && "invisible")}>Show</span>
              <span className={cn(!shown && "invisible")}>Hide</span>
            </span>
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      {(rules.length > 0 || error || caps) && (
        <p id={`${field}-line`} className={cn("flex min-h-5 items-center gap-1.5 text-[13px] text-muted-foreground tabular-nums transition-colors", met && !error && "text-foreground", wrong && "text-destructive")}>
          {met && !error && <CheckIcon aria-hidden className="size-3.5 animate-in duration-200 zoom-in-50 fade-in-0 motion-reduce:animate-none" />}
          {line}
          {caps && <span role="status" className="ml-auto text-foreground">Caps Lock is on</span>}
        </p>
      )}
    </div>
  )
}

export { PasswordField, atLeast, type PasswordRule }
