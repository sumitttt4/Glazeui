import { MarkdownText } from "@/components/ui/markdown"

const text = `## A good starting point

Readable **Markdown**, styled for your interface.

- Keep the content clear
- Give color a purpose
- Check the details`

export default function MarkdownDemo() {
  return <MarkdownText>{text}</MarkdownText>
}
