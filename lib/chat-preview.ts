import type { UIMessage } from "ai"

export function getChatPreview(messages: UIMessage[]) {
  for (let i = messages.length - 1; i >= 0; i--) {
    const message = messages[i]
    if (message.role === "system") continue
    const text = message.parts
      .filter((part) => part.type === "text")
      .map((part) => part.text)
      .join(" ")
      .trim()
    if (text) return text.replace(/\s+/g, " ").slice(0, 200)
  }
  return ""
}
