"use server"

import { auth } from "@clerk/nextjs/server"
import { and, eq, inArray } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { getDb } from "@/db"
import {
  bots,
  chatMembers,
  chats,
  createBotSchema,
  updateBotSchema,
  type CreateBotInput,
  type UpdateBotInput,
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

export async function updateBot(input: UpdateBotInput) {
  const { userId } = await auth.protect()
  const result = updateBotSchema.safeParse(input)
  if (!result.success) return { error: result.error.issues[0].message }
  const { botId, values } = result.data

  try {
    const [updated] = await getDb()
      .update(bots)
      .set({
        ...values,
        instructions: values.instructions || null,
      })
      .where(and(eq(bots.id, botId), eq(bots.userId, userId)))
      .returning({ id: bots.id })
    if (!updated) return { error: "This bot is no longer available." }
  } catch {
    return { error: "Could not update your bot. Please try again." }
  }

  revalidatePath("/", "layout")
  return { error: null }
}

export async function deleteBot(botId: string) {
  const { userId } = await auth.protect()
  const id = updateBotSchema.shape.botId.safeParse(botId)
  if (!id.success) return { error: "Invalid bot." }

  try {
    await getDb().transaction(async (tx) => {
      const [bot] = await tx
        .select({ id: bots.id })
        .from(bots)
        .where(and(eq(bots.id, id.data), eq(bots.userId, userId)))
        .for("update")
      if (!bot) return

      const memberships = tx
        .select({ chatId: chatMembers.chatId })
        .from(chatMembers)
        .where(eq(chatMembers.botId, bot.id))
      await tx
        .delete(chats)
        .where(
          and(
            eq(chats.userId, userId),
            eq(chats.kind, "direct"),
            inArray(chats.id, memberships)
          )
        )
      await tx
        .delete(bots)
        .where(and(eq(bots.id, bot.id), eq(bots.userId, userId)))
    })
  } catch {
    return { error: "Could not delete your bot. Please try again." }
  }

  revalidatePath("/", "layout")
  redirect("/")
}
