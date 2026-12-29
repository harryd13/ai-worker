import { auth } from "@clerk/nextjs/server"
import { PlusIcon } from "lucide-react"
import { nanoid } from "nanoid"

import { ChatAvatar } from "@/components/chat-avatar"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"

export default async function Page() {
  await auth.protect()

  return (
    <main className="dark flex min-h-svh items-center justify-center bg-background pt-16 text-foreground">
      <Empty className="[zoom:1.25] text-pretty sm:[zoom:1.625]">
        <EmptyHeader>
          <EmptyMedia className="mb-4">
            <ChatAvatar seed={nanoid()} className="size-8.5" />
          </EmptyMedia>
          <EmptyTitle>
            <h1>Meet your first bot</h1>
          </EmptyTitle>
          <EmptyDescription>
            Every bot gets its own personality, memory, and face. Spin one up
            and start the conversation.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button variant="secondary">
            <PlusIcon data-icon="inline-start" />
            Create a new bot
          </Button>
        </EmptyContent>
      </Empty>
    </main>
  )
}
