import "server-only"

import { auth } from "@clerk/nextjs/server"
import { and, desc, eq, sql } from "drizzle-orm"

import { getDb } from "@/db"
import { bots, chatMembers, chats } from "@/db/schema"

export async function getUserChats() {
  const { userId } = await auth.protect()
  const db = getDb()

  const firstBot = db
    .select({ name: bots.name, avatar: bots.avatar })
    .from(chatMembers)
    .innerJoin(bots, eq(bots.id, chatMembers.botId))
    .where(and(eq(chatMembers.chatId, chats.id), eq(bots.userId, userId)))
    .orderBy(chatMembers.joinedAt, chatMembers.botId)
    .limit(1)
    .as("first_bot")

  return db
    .select({
      id: chats.id,
      name: chats.name,
      lastMessageAt: chats.lastMessageAt,
      lastMessagePreview: chats.lastMessagePreview,
      bot: { name: firstBot.name, avatar: firstBot.avatar },
    })
    .from(chats)
    .leftJoinLateral(firstBot, sql`true`)
    .where(eq(chats.userId, userId))
    .orderBy(desc(chats.lastMessageAt), chats.id)
}
