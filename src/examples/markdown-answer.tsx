import { MarkdownText } from "@/components/ui/markdown"

const answer = `The total was wrong because the discount was taken off **after** tax. It is now taken off first.

\`\`\`ts
export function total(price: number, discount: number, tax: number) {
  return (price - discount) * (1 + tax)
}
\`\`\`

| Order | Before | Now |
| --- | --- | --- |
| Two seats | $98.00 | $96.80 |
| Ten seats | $490.00 | $484.00 |

Run \`npm test\` to check it. The rules are in the [tax guide](https://example.com/tax).`

export default function MarkdownAnswer() {
  return (
    <div className="w-full max-w-lg">
      <MarkdownText>{answer}</MarkdownText>
    </div>
  )
}
