import { SignInButton, SignUpButton } from "@clerk/nextjs"
import { auth } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import { Button } from "@/components/ui/button"

export default async function Page() {
  const { userId } = await auth()
  if (userId) redirect("/workspace")

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 p-6 text-center">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">AI Worker</h1>
        <p className="text-muted-foreground">Sign in to access your workspace.</p>
      </div>
      <div className="flex gap-3">
        <SignInButton mode="modal" fallbackRedirectUrl="/workspace">
          <Button>Sign in</Button>
        </SignInButton>
        <SignUpButton mode="modal" fallbackRedirectUrl="/workspace">
          <Button variant="outline">Create account</Button>
        </SignUpButton>
      </div>
    </main>
  )
}
