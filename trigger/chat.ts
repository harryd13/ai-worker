import { openai } from "@ai-sdk/openai"
import { chat } from "@trigger.dev/sdk/ai"
import { z } from "zod"

export const botChat = chat.agent({
  id: "bot-chat",
  clientDataSchema: z.object({ prompt: z.string() }),
  uiMessageStreamOptions: { sendReasoning: false },
  run: async ({ messages, signal, streamText, clientData }) =>
    streamText({
      model: openai("gpt-5.4-mini"),
      system: clientData?.prompt,
      messages,
      providerOptions: { openai: { store: false } },
      abortSignal: signal,
    }),
})
