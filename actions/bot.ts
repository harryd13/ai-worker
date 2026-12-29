"use server"

import { auth } from "@clerk/nextjs/server"
import { revalidatePath } from "next/cache"

import { getDb } from "@/db"
import { bots, createBotSchema, type CreateBotInput } from "@/db/schema"

export async function createBot(input: CreateBotInput) {
  const { userId } = await auth.protect()
  const result = createBotSchema.safeParse(input)
  if (!result.success) {
    return { error: result.error.issues[0].message }
  }

  try {
    await getDb()
      .insert(bots)
      .values({
        ...result.data,
        instructions: result.data.instructions || null,
        userId,
      })
  } catch {
    return { error: "Could not save your bot. Please try again." }
  }

  revalidatePath("/")
  return { error: null }
}
