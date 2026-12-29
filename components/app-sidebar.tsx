import { UserButton } from "@clerk/nextjs"
import Link from "next/link"
import { formatDistanceToNowStrict } from "date-fns"
import { PlusIcon, UsersIcon } from "lucide-react"

import { BotDialog } from "@/components/bot-dialog"
import { ChatAvatar } from "@/components/chat-avatar"
import { ChatSearch } from "@/components/chat-search"
import { Button } from "@/components/ui/button"
import { DialogTrigger } from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"
import { getUserChats } from "@/queries/bots"

export async function AppSidebar() {
  const chats = (await getUserChats()).map((chat) => {
    const name = chat.bot?.name ?? chat.name ?? "Unknown bot"
    const preview = chat.lastMessagePreview || "No messages yet"
    return {
      id: chat.id,
      name,
      preview,
      row: (
        <>
          <ChatAvatar
            seed={chat.bot?.avatar ?? chat.id}
            className="shrink-0 group-data-[collapsible=icon]:size-6"
          />
          <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
            <div className="flex items-baseline justify-between gap-2">
              <span className="truncate font-medium">{name}</span>
              <time
                dateTime={chat.lastMessageAt.toISOString()}
                className="shrink-0 text-xs text-muted-foreground"
              >
                {formatDistanceToNowStrict(chat.lastMessageAt)}
              </time>
            </div>
            <p className="truncate text-xs text-muted-foreground">{preview}</p>
          </div>
        </>
      ),
    }
  })

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <div className="flex justify-end">
          <BotDialog>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button variant="ghost" size="icon" aria-label="Create" />
                }
              >
                <PlusIcon />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="dark w-52">
                <DropdownMenuGroup>
                  <DialogTrigger
                    nativeButton={false}
                    render={<DropdownMenuItem />}
                  >
                    <PlusIcon />
                    Create new bot
                  </DialogTrigger>
                  <DropdownMenuItem disabled>
                    <UsersIcon />
                    Create group chat
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </BotDialog>
        </div>
        <ChatSearch chats={chats} />
      </SidebarHeader>
      <SidebarContent className="group-data-[collapsible=icon]:overflow-y-auto">
        <SidebarGroup aria-label="Chats">
          <SidebarGroupContent>
            <SidebarMenu className="group-data-[collapsible=icon]:gap-2">
              {chats.map((chat) => (
                <SidebarMenuItem key={chat.id}>
                  <SidebarMenuButton
                    render={
                      <Link href={`/chats/${chat.id}`} prefetch={false} />
                    }
                    size="lg"
                    aria-label={chat.name}
                    tooltip={chat.name}
                    className="h-14 group-data-[collapsible=icon]:justify-center"
                  >
                    {chat.row}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="mt-auto">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              render={<div />}
              size="lg"
              className="focus-within:ring-2"
            >
              <UserButton
                showName
                appearance={{
                  elements: {
                    rootBox: "size-full min-w-0",
                    userButtonTrigger:
                      "size-full justify-start rounded-md p-0! text-inherit group-data-[collapsible=icon]:justify-center!",
                    userButtonBox: "min-w-0 flex-row gap-2",
                    userButtonAvatarBox: "order-first size-6! shrink-0",
                    userButtonOuterIdentifier:
                      "truncate p-0 text-sm font-medium text-inherit group-data-[collapsible=icon]:hidden!",
                  },
                }}
              />
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
