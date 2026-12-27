/** What people call a component when it is not its name here. */
const SEARCH_ALIASES: Record<string, string[]> = {
  dialog: ["modal", "popup", "window"], switch: ["toggle"], select: ["dropdown", "picker"], "palette-picker": ["color", "theme", "swatch"],
  "option-card": ["radio", "choice", "tile"], "copy-snippet": ["code", "clipboard"], "status-callout": ["alert", "banner", "notice"],
  "animated-icons": ["icon", "animation", "lottie", "motion", "hugeicons"], "voice-orb": ["ai", "assistant", "voice", "siri", "agent"],
  "live-transcript": ["transcription", "speech", "captions", "stt", "whisper"], "voice-input": ["microphone", "record", "dictation"],
  "audio-waveform": ["audio", "visualizer", "equalizer"], "streaming-text": ["typewriter", "llm", "shimmer", "thinking"],
  "speak-button": ["tts", "text to speech", "read aloud"], "material-picker": ["glass", "frost", "aurora", "glassmorphism"],
  "chat-window": ["chat", "chatbot", "assistant", "gpt", "conversation"], "model-picker": ["llm", "model", "provider"],
  "prompt-suggestions": ["prompts", "starter", "examples"], "token-counter": ["tokens", "context", "usage", "cost"],
}

/** Whether a component answers a search, by its name, what it does, or another word for it. */
export function matchesSearch(entry: { slug: string; title: string; description: string }, search: string) {
  const q = search.trim().toLowerCase()
  if (!q) return true
  if (`${entry.title} ${entry.description} ${entry.slug}`.toLowerCase().includes(q)) return true
  return (SEARCH_ALIASES[entry.slug] ?? []).some((word) => word.includes(q) || q.includes(word))
}
