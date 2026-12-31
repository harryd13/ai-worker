"use server"

import { auth } from "@trigger.dev/sdk"
import { auth as clerkAuth } from "@clerk/nextjs/server"
import { chat, defaultStorage } from "@trigger.dev/sdk/ai"
import { and, eq, sql } from "drizzle-orm"
import { refresh } from "next/cache"
import { getDb } from "@/db"
import { chats } from "@/db/schema"
import { getChatPreview } from "@/lib/chat-preview"
import { getBotPrompt, getChat } from "@/queries/chats"

const start = chat.createStartSessionAction("bot-chat")
const load = chat.createLoadTranscriptAction(defaultStorage)

async function requireChat(chatId: string) {
  const record = await getChat(chatId)
  if (!record) throw new Error("Chat not found")
  return record
}

export async function startChatSession(chatId: string) {
  const { bot } = await requireChat(chatId)
  return start({ chatId, clientData: { prompt: getBotPrompt(bot) } })
}

export async function mintChatAccessToken(chatId: string) {
  await requireChat(chatId)
  return auth.createPublicToken({
    scopes: { read: { sessions: chatId }, write: { sessions: chatId } },
    expirationTime: "1h",
  })
}

export async function loadTranscript({ chatId }: { chatId: string }) {
  const record = await requireChat(chatId)
  const { messages, cursors } = await load({ chatId })
  const preview = getChatPreview(messages)
  if (preview && preview !== record.lastMessagePreview) {
    await savePreview(record.id, record.userId, preview, false).catch(() => {
      console.warn("Could not refresh the saved chat preview.")
    })
  }
  return { messages, cursors }
}

async function savePreview(
  chatId: string,
  userId: string,
  preview: string,
  newMessage: boolean
) {
  await getDb()
    .update(chats)
    .set({
      lastMessagePreview: preview,
      lastMessageAt: newMessage ? sql`now()` : undefined,
    })
    .where(and(eq(chats.id, chatId), eq(chats.userId, userId)))
  refresh()
}

export async function updateChatPreview(chatId: string, preview: string) {
  if (typeof preview !== "string" || !preview.trim() || preview.length > 200)
    return
  const { userId } = await clerkAuth.protect()
  await savePreview(chatId, userId, preview, true)
}
