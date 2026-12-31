"use client"

import {
  createContext,
  startTransition,
  useContext,
  useOptimistic,
  type ReactNode,
} from "react"
import { useRouter } from "next/navigation"
import { ChatHeader } from "@/components/chat-header"

export type ChatPreview = { id: string; name: string; avatar: string }

const Navigation = createContext<{
  pending: ChatPreview | null
  openChat: (chat: ChatPreview) => void
} | null>(null)

export function ChatNavigation({ children }: { children: ReactNode }) {
  const router = useRouter()
  const [pending, setPending] = useOptimistic<ChatPreview | null>(null)

  function openChat(chat: ChatPreview) {
    startTransition(() => {
      setPending(chat)
      router.push(`/chats/${chat.id}`)
    })
  }

  return (
    <Navigation.Provider value={{ pending, openChat }}>
      {children}
    </Navigation.Provider>
  )
}

export function useChatNavigation() {
  const navigation = useContext(Navigation)
  if (!navigation) throw new Error("ChatNavigation is missing")
  return navigation
}

export function ChatView({ children }: { children: ReactNode }) {
  const { pending } = useChatNavigation()
  return pending ? <ChatHeader bot={pending} pending /> : children
}
