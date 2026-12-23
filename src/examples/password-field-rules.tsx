import { atLeast, PasswordField, type PasswordRule } from "@/components/ui/password-field"

const RULES: PasswordRule[] = [
  atLeast(10),
  { missing: (value) => (/\d/.test(value) ? undefined : "Add a number") },
  { missing: (value) => (/studio/i.test(value) ? "Leave out the name of your studio" : undefined) },
]

export default function PasswordFieldRules() {
  return <PasswordField label="Studio password" rules={RULES} className="max-w-xs" />
}
