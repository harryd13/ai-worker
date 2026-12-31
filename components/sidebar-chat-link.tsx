"use client"

import { useEffect, useRef, type ReactNode } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import {
  useChatNavigation,
  type ChatPreview,
} from "@/components/chat-navigation"

import { SidebarMenuButton } from "@/components/ui/sidebar"

export function SidebarChatLink({
  id,
  name,
  avatar,
  children,
}: ChatPreview & {
  children: ReactNode
}) {
  const { chatId } = useParams()
  const { pending, openChat } = useChatNavigation()
  const isActive = (pending?.id ?? chatId) === id
  const link = useRef<HTMLAnchorElement>(null)

  useEffect(() => {
    if (!isActive) return
    link.current?.focus({ preventScroll: true })
    link.current?.scrollIntoView({ block: "nearest" })
  }, [isActive])

  return (
    <SidebarMenuButton
      render={
        <Link
          ref={link}
          href={`/chats/${id}`}
          onNavigate={(event) => {
            event.preventDefault()
            if (!isActive) openChat({ id, name, avatar })
          }}
        />
      }
      isActive={isActive}
      aria-current={isActive ? "page" : undefined}
      aria-label={name}
      tooltip={name}
      size="lg"
      className="h-14 group-data-[collapsible=icon]:justify-center"
    >
      {children}
    </SidebarMenuButton>
  )
}
