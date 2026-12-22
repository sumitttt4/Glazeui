import { Label } from "@/components/ui/label"
import { TagInput } from "@/components/ui/tag-input"

export default function TagInputDemo() {
  return (
    <div className="grid w-full max-w-md gap-2">
      <Label htmlFor="topics">Topics</Label>
      <TagInput id="topics" defaultValue={["Ceramics", "Glaze tests", "Kiln"]} placeholder="Add a topic" />
      <p className="text-[13px] text-muted-foreground">Try pasting: raku, stoneware, slip</p>
    </div>
  )
}
