import { MonitorIcon } from "lucide-react"

import { ChatAvatar } from "@/components/chat-avatar"
import { BotDialog } from "@/components/bot-dialog"
import { Button } from "@/components/ui/button"
import { DialogTrigger } from "@/components/ui/dialog"
import type { ChatBot } from "@/queries/chats"

type ChatHeaderProps =
  | { bot: ChatBot; pending?: false }
  | { bot: Pick<ChatBot, "avatar" | "name">; pending: true }

export function ChatHeader({ bot, pending }: ChatHeaderProps) {
  const identity = (
    <>
      <ChatAvatar seed={bot.avatar} className="shrink-0" />
      <span className="min-w-0 wrap-anywhere">{bot.name}</span>
    </>
  )
  const triggerClass =
    "-ml-2 h-auto min-h-10 max-w-full gap-2 px-2 py-1 text-left text-base font-semibold whitespace-normal"
  return (
    <header className="flex min-h-14 shrink-0 items-center gap-2 border-b px-4 py-2">
      <h1 className="min-w-0 flex-1">
        {pending ? (
          <Button
            variant="ghost"
            aria-busy="true"
            aria-disabled="true"
            className={triggerClass}
          >
            {identity}
          </Button>
        ) : (
          <BotDialog key={bot.id} bot={bot}>
            <DialogTrigger
              render={<Button variant="ghost" />}
              aria-label={`Edit ${bot.name}`}
              className={triggerClass}
            >
              {identity}
            </DialogTrigger>
          </BotDialog>
        )}
      </h1>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Desktop"
        aria-disabled="true"
      >
        <MonitorIcon />
      </Button>
    </header>
  )
}
