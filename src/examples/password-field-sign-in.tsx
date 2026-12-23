import * as React from "react"

import { Button } from "@/components/ui/button"
import { PasswordField } from "@/components/ui/password-field"

export default function PasswordFieldSignIn() {
  const [error, setError] = React.useState<string>()
  return (
    <form
      className="grid w-full max-w-xs gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        setError("That password doesn't match this account")
      }}
    >
      <PasswordField rules={[]} autoComplete="current-password" error={error} onValueChange={() => setError(undefined)} />
      <Button type="submit">Sign in</Button>
    </form>
  )
}
