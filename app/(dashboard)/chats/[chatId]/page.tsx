import { notFound } from "next/navigation"

import { ChatHeader } from "@/components/chat-header"
import { Chat } from "@/components/chat"
import { getBotPrompt, getChat } from "@/queries/chats"

export default async function Page({ params }: PageProps<"/chats/[chatId]">) {
  const { chatId } = await params
  const chat = await getChat(chatId)
  if (!chat) notFound()

  return (
    <div className="flex h-dvh flex-col">
      <ChatHeader bot={chat.bot} />
      <Chat
        key={chat.id}
        id={chat.id}
        name={chat.bot.name}
        prompt={getBotPrompt(chat.bot)}
      />
    </div>
  )
}
