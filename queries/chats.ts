import "server-only"

import { auth } from "@clerk/nextjs/server"
import { and, eq } from "drizzle-orm"

import { getDb } from "@/db"
import { bots, chatMembers, chats } from "@/db/schema"

export async function getChat(chatId: string) {
  const { userId } = await auth.protect()
  const [chat] = await getDb()
    .select({
      id: chats.id,
      name: chats.name,
      bot: {
        id: bots.id,
        name: bots.name,
        avatar: bots.avatar,
        job: bots.job,
        instructions: bots.instructions,
      },
    })
    .from(chats)
    .innerJoin(chatMembers, eq(chatMembers.chatId, chats.id))
    .innerJoin(bots, eq(bots.id, chatMembers.botId))
    .where(
      and(
        eq(chats.id, chatId),
        eq(chats.userId, userId),
        eq(bots.userId, userId)
      )
    )
    .orderBy(chatMembers.joinedAt, chatMembers.botId)
    .limit(1)

  return chat ?? null
}

export type ChatBot = NonNullable<Awaited<ReturnType<typeof getChat>>>["bot"]
