"use server"

import { auth } from "@clerk/nextjs/server"
import { revalidatePath } from "next/cache"

import { getDb } from "@/db"
import {
  bots,
  chatMembers,
  chats,
  createBotSchema,
  type CreateBotInput,
} from "@/db/schema"

export async function createBot(input: CreateBotInput) {
  const { userId } = await auth.protect()
  const result = createBotSchema.safeParse(input)
  if (!result.success) {
    return { error: result.error.issues[0].message }
  }

  try {
    await getDb().transaction(async (tx) => {
      const [bot] = await tx
        .insert(bots)
        .values({
          ...result.data,
          instructions: result.data.instructions || null,
          userId,
        })
        .returning({ id: bots.id })

      const [chat] = await tx
        .insert(chats)
        .values({ userId, kind: "direct" })
        .returning({ id: chats.id })

      await tx.insert(chatMembers).values({ chatId: chat.id, botId: bot.id })
    })
  } catch {
    return { error: "Could not save your bot. Please try again." }
  }

  revalidatePath("/")
  return { error: null }
}
