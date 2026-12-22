import { Label } from "@/components/ui/label"
import { TagInput } from "@/components/ui/tag-input"

export default function TagInputEmails() {
  return (
    <div className="grid w-full max-w-md gap-2">
      <Label htmlFor="people">Invite people</Label>
      <TagInput
        id="people"
        max={5}
        defaultValue={["maya@example.com"]}
        placeholder="name@example.com"
        validate={(tag) => (/^\S+@\S+\.\S+$/.test(tag) ? undefined : `${tag} isn't an email address`)}
      />
    </div>
  )
}
