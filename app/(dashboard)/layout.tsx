import { cookies } from "next/headers"

import { AppSidebar } from "@/components/app-sidebar"
import { ChatNavigation, ChatView } from "@/components/chat-navigation"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const cookieStore = await cookies()
  const defaultOpen = cookieStore.get("sidebar_state")?.value !== "false"

  return (
    <SidebarProvider defaultOpen={defaultOpen} className="dark text-foreground">
      <ChatNavigation>
        <AppSidebar />
        <SidebarInset className="min-w-0">
          <ChatView>{children}</ChatView>
        </SidebarInset>
      </ChatNavigation>
    </SidebarProvider>
  )
}
