import { ChatWindow, type ChatMessage } from "@/components/ui/chat-window"

const earlier: ChatMessage[] = [
  { id: "1", role: "user", content: "Which day works best for the launch?", files: ["team-calendar-january.pdf"] },
  { id: "2", role: "assistant", content: "Tuesday the 12th. Everyone is in, and nothing else goes out that week." },
]

/** An answer that arrives in pieces. Yours would come from your server. */
async function* respond(messages: ChatMessage[]) {
  const question = messages[messages.length - 1].content
  await new Promise((resolve) => setTimeout(resolve, 700))
  for (const piece of ["You asked: ", `“${question}” `, "This answer ", "came in ", "five pieces."]) {
    await new Promise((resolve) => setTimeout(resolve, 160))
    yield piece
  }
}

export default function ChatWindowConversation() {
  return <ChatWindow title="Launch plan" initialMessages={earlier} respond={respond} className="h-[440px]" />
}
