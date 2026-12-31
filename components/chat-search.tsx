"use client"

import {
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react"
import { defaultFilter } from "cmdk"
import {
  useChatNavigation,
  type ChatPreview,
} from "@/components/chat-navigation"
import { SearchIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { Kbd } from "@/components/ui/kbd"
import { useSidebar } from "@/components/ui/sidebar"

type SearchChat = ChatPreview & {
  preview: string
  row: ReactNode
}

const subscribe = () => () => {}

export function ChatSearch({ chats }: { chats: SearchChat[] }) {
  const { state, isMobile } = useSidebar()
  const collapsed = !isMobile && state === "collapsed"
  const [open, setOpen] = useState(false)
  const { openChat } = useChatNavigation()
  const shortcut = useSyncExternalStore(
    subscribe,
    () => (/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘K" : "Ctrl+K"),
    () => "Ctrl+K"
  )

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (
        !(event.metaKey || event.ctrlKey) ||
        event.key.toLowerCase() !== "k" ||
        event.altKey ||
        event.shiftKey
      )
        return
      event.preventDefault()
      if (!event.repeat) setOpen((current) => !current)
    }
    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [])

  return (
    <>
      <Button
        variant="ghost"
        size={collapsed ? "icon" : "default"}
        aria-label="Search chats"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-keyshortcuts="Control+k Meta+k"
        onClick={() => setOpen(true)}
        className={
          collapsed
            ? undefined
            : "h-8 w-full min-w-0 justify-start rounded-lg border border-input bg-transparent px-2.5 py-1 text-base font-normal text-muted-foreground transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 md:text-sm dark:bg-input/30 dark:disabled:bg-input/80"
        }
      >
        <SearchIcon />
        {!collapsed && (
          <>
            Search
            <Kbd className="ml-auto bg-transparent">{shortcut}</Kbd>
          </>
        )}
      </Button>
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Search chats"
        description="Search by bot name or message preview."
        className="dark top-1/2 -translate-y-1/2 sm:max-w-lg"
      >
        <Command
          label="Search chats"
          filter={(_, search, keywords) =>
            defaultFilter(keywords?.join(" ") ?? "", search)
          }
        >
          <CommandInput placeholder="Search chats..." />
          <CommandList className="max-h-[min(18rem,60dvh)]">
            <CommandEmpty>No chats found.</CommandEmpty>
            <CommandGroup>
              {chats.map(({ id, name, avatar, preview, row }) => (
                <CommandItem
                  key={id}
                  value={id}
                  keywords={[name, preview]}
                  onSelect={() => {
                    setOpen(false)
                    openChat({ id, name, avatar })
                  }}
                >
                  {row}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  )
}
