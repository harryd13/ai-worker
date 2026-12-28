import { UserButton } from "@clerk/nextjs"
import { auth } from "@clerk/nextjs/server"

export default async function WorkspacePage() {
  await auth.protect({ unauthenticatedUrl: "/" })

  return (
    <main className="mx-auto max-w-5xl p-6">
      <header className="flex items-center justify-between border-b pb-4">
        <span className="font-semibold">AI Worker</span>
        <UserButton />
      </header>
      <h1 className="mt-8 text-2xl font-medium">Your workspace</h1>
    </main>
  )
}
