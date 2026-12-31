import { openai } from "@ai-sdk/openai"
import {
  createUIMessageStreamResponse,
  streamText,
  toUIMessageStream,
} from "ai"
import { z } from "zod"

import { getChat } from "@/queries/chats"

const chatRequest = z.object({
  id: z.string().min(1),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        parts: z.array(
          z.object({ type: z.string(), text: z.string().optional() })
        ),
      })
    )
    .min(1),
})

export async function POST(request: Request) {
  const body = chatRequest.safeParse(await request.json().catch(() => null))
  if (!body.success)
    return new Response("Invalid chat request", { status: 400 })

  const chat = await getChat(body.data.id)
  if (!chat) return new Response("Chat not found", { status: 404 })

  const { name, job, instructions } = chat.bot
  const result = streamText({
    model: openai("gpt-5.4-mini"),
    instructions: [`You are ${name}. Your job: ${job}.`, instructions]
      .filter(Boolean)
      .join("\n"),
    messages: body.data.messages.map(({ role, parts }) => ({
      role,
      content: parts
        .filter((part) => part.type === "text")
        .map((part) => part.text)
        .join(""),
    })),
    providerOptions: { openai: { store: false } },
    abortSignal: request.signal,
  })

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream, sendReasoning: false }),
  })
}
