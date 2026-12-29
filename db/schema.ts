import { index, pgTable, text, timestamp } from "drizzle-orm/pg-core"
import { createInsertSchema } from "drizzle-zod"
import { nanoid } from "nanoid"
import { z } from "zod"

export const bots = pgTable(
  "bots",
  {
    id: text("id").primaryKey().$defaultFn(() => nanoid()),
    userId: text("user_id").notNull(),
    name: text("name").notNull(),
    avatar: text("avatar").notNull().$defaultFn(() => nanoid()),
    job: text("job").notNull(),
    instructions: text("instructions"),
    sandboxId: text("sandbox_id"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("bots_user_id_idx").on(table.userId)]
)

export const insertBotSchema = createInsertSchema(bots, {
  name: (field) => field.trim().min(1, "Enter a name."),
  job: (field) => field.trim().min(1, "Enter a job."),
  avatar: (field) => field.trim().min(1, "Choose a face."),
  instructions: (field) => field.trim(),
})

export const createBotSchema = insertBotSchema.pick({
  name: true,
  job: true,
  avatar: true,
  instructions: true,
})

export type CreateBotInput = z.infer<typeof createBotSchema>
