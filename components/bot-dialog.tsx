"use client"

import { useState, useTransition } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { PlusIcon, ShuffleIcon } from "lucide-react"
import { nanoid } from "nanoid"
import { useForm, useWatch } from "react-hook-form"

import { createBot, deleteBot, updateBot } from "@/actions/bot"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import type { ChatBot } from "@/queries/chats"
import { createBotSchema, type CreateBotInput } from "@/db/schema"
import { ChatAvatar } from "@/components/chat-avatar"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"

const presets = [
  {
    job: "Research assistant",
    name: "Ada",
    instructions:
      "Summarize the evidence, cite sources, and flag anything you couldn't verify.",
  },
  {
    job: "Code reviewer",
    name: "Lin",
    instructions:
      "Prioritize bugs and security risks. Explain each issue and suggest a minimal fix.",
  },
  {
    job: "Writing editor",
    name: "Quinn",
    instructions:
      "Improve clarity and flow while keeping my voice. Explain major edits.",
  },
  {
    job: "Tutor",
    name: "Sage",
    instructions:
      "Ask what I already know, explain one step at a time, and check my understanding.",
  },
]

function DeleteBotDialog({
  bot,
  disabled,
}: {
  bot: ChatBot
  disabled: boolean
}) {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState("")
  const [pending, startTransition] = useTransition()

  function confirmDelete() {
    setError("")
    startTransition(async () => {
      const result = await deleteBot(bot.id)
      setError(result.error)
    })
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (pending) return
        setError("")
        setOpen(next)
      }}
    >
      <AlertDialogTrigger
        render={
          <Button
            type="button"
            variant="destructive"
            className="sm:mr-auto"
            disabled={disabled}
          />
        }
      >
        Delete
      </AlertDialogTrigger>
      <AlertDialogContent className="dark">
        <AlertDialogHeader>
          <AlertDialogTitle className="wrap-anywhere">
            Delete {bot.name}?
          </AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes the bot and its direct chats. Group chats
            will remain without this bot. This cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <FieldError>{error}</FieldError>
        <AlertDialogFooter>
          <AlertDialogCancel type="button" disabled={pending}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            type="button"
            variant="destructive"
            disabled={pending}
            onClick={confirmDelete}
          >
            {pending ? "Deleting..." : "Delete bot"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export function BotDialog({
  bot,
  initialAvatar,
  children,
}: {
  bot?: ChatBot
  initialAvatar?: string
  children?: React.ReactNode
}) {
  const [open, setOpen] = useState(false)
  const defaults = {
    avatar: bot?.avatar ?? initialAvatar,
    name: bot?.name ?? "",
    job: bot?.job ?? "",
    instructions: bot?.instructions ?? "",
  }
  const {
    control,
    register,
    reset,
    setValue,
    setError,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateBotInput>({
    resolver: zodResolver(createBotSchema),
    defaultValues: defaults,
  })
  const avatar = useWatch({ control, name: "avatar" })

  async function submit(values: CreateBotInput) {
    try {
      const { error } = bot
        ? await updateBot({ botId: bot.id, values })
        : await createBot(values)
      if (error) {
        setError("root", { message: error })
        return
      }
      setOpen(false)
      toast.add({
        title: values.name + (bot ? " updated" : " created"),
        type: "success",
      })
    } catch {
      setError("root", {
        message:
          "Unable to confirm the save. Check your connection and try again.",
      })
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (isSubmitting) return
        if (next) reset({ ...defaults, avatar: defaults.avatar ?? nanoid() })
        setOpen(next)
      }}
    >
      {children ?? (
        <DialogTrigger render={<Button variant="secondary" />}>
          <PlusIcon data-icon="inline-start" />
          Create a new bot
        </DialogTrigger>
      )}
      <DialogContent
        className="dark max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-[34rem]"
        showCloseButton={!isSubmitting}
      >
        <DialogHeader>
          <DialogTitle>{bot ? "Edit bot" : "New bot"}</DialogTitle>
          <DialogDescription>
            {bot
              ? "Update the face, name, job, or instructions."
              : "Give it a face, a name, and a job to do."}
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={handleSubmit(submit)}
          noValidate
          className="flex min-w-0 flex-col gap-4"
        >
          <fieldset
            disabled={isSubmitting}
            className="flex min-w-0 flex-col gap-4"
          >
            <div
              className="flex flex-wrap gap-2"
              role="group"
              aria-label="Bot templates"
            >
              {presets.map((preset) => (
                <Button
                  key={preset.job}
                  type="button"
                  variant="outline"
                  size="sm"
                  className="rounded-full px-3"
                  onClick={() => reset({ ...preset, avatar })}
                >
                  {preset.job}
                </Button>
              ))}
            </div>
            <FieldGroup>
              <Field orientation="horizontal" className="flex-wrap items-start">
                <ChatAvatar
                  seed={avatar ?? initialAvatar ?? ""}
                  className="size-14"
                />
                <FieldContent>
                  <FieldTitle>Face</FieldTitle>
                  <FieldDescription>
                    Shuffle until you find one you like.
                  </FieldDescription>
                </FieldContent>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setValue("avatar", nanoid())}
                >
                  <ShuffleIcon data-icon="inline-start" />
                  Shuffle
                </Button>
              </Field>
              <Field data-invalid={!!errors.name}>
                <FieldLabel htmlFor="bot-name">Name</FieldLabel>
                <Input
                  id="bot-name"
                  required
                  placeholder="Ada"
                  aria-invalid={!!errors.name}
                  {...register("name")}
                />
                <FieldError errors={[errors.name]} />
              </Field>
              <Field data-invalid={!!errors.job}>
                <FieldLabel htmlFor="bot-job">Job</FieldLabel>
                <Input
                  id="bot-job"
                  required
                  placeholder="Research assistant"
                  aria-invalid={!!errors.job}
                  {...register("job")}
                />
                <FieldError errors={[errors.job]} />
              </Field>
              <Field data-invalid={!!errors.instructions}>
                <FieldLabel htmlFor="bot-instructions">
                  How it should work
                </FieldLabel>
                <Textarea
                  id="bot-instructions"
                  className="min-h-26"
                  placeholder="Answer briefly, cite sources, and ask before running anything destructive."
                  aria-invalid={!!errors.instructions}
                  {...register("instructions")}
                />
                <FieldError errors={[errors.instructions]} />
              </Field>
            </FieldGroup>
          </fieldset>
          <FieldError>{errors.root?.message}</FieldError>
          <DialogFooter>
            {bot && <DeleteBotDialog bot={bot} disabled={isSubmitting} />}
            <DialogClose
              render={
                <Button
                  type="button"
                  variant="outline"
                  disabled={isSubmitting}
                />
              }
            >
              Cancel
            </DialogClose>
            <Button type="submit" disabled={isSubmitting}>
              {bot
                ? isSubmitting
                  ? "Saving..."
                  : "Save changes"
                : isSubmitting
                  ? "Creating..."
                  : "Create bot"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
