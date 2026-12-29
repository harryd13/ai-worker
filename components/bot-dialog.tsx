"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { PlusIcon, ShuffleIcon } from "lucide-react"
import { nanoid } from "nanoid"
import { useForm, useWatch } from "react-hook-form"

import { createBot } from "@/actions/bot"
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

export function BotDialog({
  initialAvatar,
  children,
}: {
  initialAvatar?: string
  children?: React.ReactNode
}) {
  const [open, setOpen] = useState(false)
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
    defaultValues: {
      avatar: initialAvatar,
      name: "",
      job: "",
      instructions: "",
    },
  })
  const avatar = useWatch({ control, name: "avatar" })

  async function submit(values: CreateBotInput) {
    try {
      const { error } = await createBot(values)
      if (error) {
        setError("root", { message: error })
        return
      }
      setOpen(false)
      toast.add({ title: values.name + " created", type: "success" })
    } catch {
      setError("root", {
        message:
          "Unable to confirm creation. Check your connection and try again.",
      })
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (isSubmitting) return
        if (next)
          reset({
            avatar: initialAvatar ?? nanoid(),
            name: "",
            job: "",
            instructions: "",
          })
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
          <DialogTitle>New bot</DialogTitle>
          <DialogDescription>
            Give it a face, a name, and a job to do.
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
              {isSubmitting ? "Creating..." : "Create bot"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
