"use client"

import { useChat } from "@ai-sdk/react"
import {
  useLoadTranscript,
  useTriggerChatTransport,
} from "@trigger.dev/sdk/chat/react"
import type { ChatTransport, UIMessage } from "ai"
import {
  loadTranscript,
  mintChatAccessToken,
  startChatSession,
  updateChatPreview,
} from "@/actions/chat"
import { getChatPreview } from "@/lib/chat-preview"
import type { botChat } from "@/trigger/chat"
import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation"
import {
  Message,
  MessageContent,
  MessageResponse,
} from "@/components/ai-elements/message"
import {
  PromptInput,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
} from "@/components/ai-elements/prompt-input"
import { Button } from "@/components/ui/button"

export function Chat({
  id,
  name,
  prompt,
}: {
  id: string
  name: string
  prompt: string
}) {
  const transport = useTriggerChatTransport<typeof botChat>({
    task: "bot-chat",
    accessToken: ({ chatId }) => mintChatAccessToken(chatId),
    startSession: ({ chatId }) => startChatSession(chatId),
    clientData: { prompt },
  })
  const { messages, isLoading, error } = useLoadTranscript(id, loadTranscript, {
    transport,
  })
  if (isLoading)
    return (
      <p role="status" className="p-4 text-sm text-muted-foreground">
        Loading chat…
      </p>
    )
  if (error)
    return (
      <p role="alert" className="p-4">
        Couldn’t load this chat. Refresh to retry.
      </p>
    )

  return (
    <ChatView
      id={id}
      name={name}
      transport={transport}
      initialMessages={messages}
    />
  )
}

function ChatView({
  id,
  name,
  transport,
  initialMessages,
}: {
  id: string
  name: string
  transport: ChatTransport<UIMessage>
  initialMessages: UIMessage[]
}) {
  const { messages, sendMessage, status, stop, error, regenerate } = useChat({
    id,
    transport,
    messages: initialMessages,
    onFinish: ({ messages }) => {
      const preview = getChatPreview(messages)
      if (preview) {
        void updateChatPreview(id, preview).catch(() => {
          console.warn("Could not update the chat preview.")
        })
      }
    },
  })
  const busy = status === "submitted" || status === "streaming"

  return (
    <>
      <Conversation className="min-h-0">
        <ConversationContent className="mx-auto min-h-full w-full max-w-3xl">
          {!messages.length && (
            <ConversationEmptyState
              title={`Chat with ${name}`}
              description="Send a message to get started."
            />
          )}
          {messages.map((message) => (
            <Message key={message.id} from={message.role}>
              <MessageContent>
                {message.parts.map(
                  (part, index) =>
                    part.type === "text" && (
                      <MessageResponse key={index}>{part.text}</MessageResponse>
                    )
                )}
              </MessageContent>
            </Message>
          ))}
          {status === "submitted" && (
            <p role="status" className="text-sm text-muted-foreground">
              Thinking…
            </p>
          )}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>
      <div className="mx-auto w-full max-w-3xl p-4">
        {error && (
          <div
            role="alert"
            className="mb-2 flex items-center justify-between text-sm"
          >
            Couldn’t get a reply.
            <Button variant="outline" onClick={() => regenerate()}>
              Retry
            </Button>
          </div>
        )}
        <PromptInput
          onSubmit={({ text }) => {
            if (!busy && text.trim()) void sendMessage({ text: text.trim() })
          }}
        >
          <PromptInputTextarea
            aria-label="Message"
            placeholder={`Message ${name}…`}
            disabled={busy}
          />
          <PromptInputFooter className="justify-end">
            <PromptInputSubmit status={busy ? status : "ready"} onStop={stop} />
          </PromptInputFooter>
        </PromptInput>
      </div>
    </>
  )
}
