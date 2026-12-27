import { TokenCounter } from "@/components/ui/token-counter"

const chats = [
  { name: "Weekly notes", used: 41_000 },
  { name: "Contract review", used: 156_000 },
  { name: "Research archive", used: 191_000 },
  { name: "Imported thread", used: 214_000 },
]

export default function TokenCounterLevels() {
  return (
    <ul className="bg-card divide-border flex w-full max-w-sm flex-col divide-y rounded-xl px-4">
      {chats.map((chat) => (
        <li key={chat.name} className="flex items-center justify-between py-2.5 text-sm">
          {chat.name}
          <TokenCounter used={chat.used} limit={200_000} />
        </li>
      ))}
    </ul>
  )
}
