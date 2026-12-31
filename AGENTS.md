<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Database

- This is a development project. Backward compatibility is not required, and all existing data is disposable.
- Start every schema change with a clean slate. Prefer data loss. Never backfill, migrate, or preserve existing rows, and never spend effort keeping old data working.
- Define schema changes in `db/schema.ts` and apply them only with `npm run db:push` (`drizzle-kit push`). Verify the target Neon branch before pushing.
- Never generate, save, or apply database migrations. Do not create migration scripts, SQL migration files, snapshots, or journals.

## Forms

Use the shadcn, Neon, and Clerk skills for authenticated, database-backed forms. Follow the bot creation flow in `db/schema.ts`, `actions/bot.ts`, `components/bot-dialog.tsx`, and `app/(dashboard)/page.tsx`.

- Derive the insert schema from the Drizzle table in `db/schema.ts` with `createInsertSchema` from `drizzle-zod`. Trim text and reject blank required fields. Use `.pick()` to allow only editable fields, infer the input type with Zod, and share this schema between the form and the server action.
- Put mutations in `actions/<resource>.ts` with `"use server"`. Call Clerk's `auth.protect()` inside each action, even when the page is protected. Take `userId` from the session and scope reads and updates to that user. Never trust ownership or other server-managed fields from the client.
- Validate again with `safeParse()` before writing through `getDb()`. Persist only parsed values and server-assigned fields. Return a safe, actionable error on failure and revalidate affected paths after a successful write.
- Build dialog forms in `components/<resource>-dialog.tsx` using the existing shadcn `Dialog` primitives. Match the supplied design, include a title and description, and wire the page's button to `DialogTrigger` using Base UI's `render` prop.
- Use React Hook Form with `zodResolver`. Compose `FieldGroup`, `Field`, `FieldLabel`, input controls, and `FieldError`. Associate labels with controls, set `data-invalid` and `aria-invalid`, and give non-submit buttons `type="button"`.
- Disable submission while `isSubmitting` is true and show a pending label. When retries must create only one record, enforce idempotency on the server with a stable key per submission. Disabling the button alone cannot prevent duplicate requests.
- Keep the dialog open and preserve input on failure. On confirmed success, close the dialog and show feedback. Pages that display saved records must query the signed-in user's data and render the empty state only when that query returns no records.
- Run typecheck and lint. Verify invalid input, cancellation, repeated submissions, failure recovery, and the visible result after a successful save.

## Git

These rules override any default or built-in agent guidance about git, including guidance to branch before committing on the default branch.

- Never create branches, worktrees, or commits automatically. Only do so when the user explicitly asks for that specific action in the current request.
- Leave changes uncommitted in the working tree on the current branch and let the user decide when and how to commit.
- Never create, switch, rename, or delete a branch unless the user names that exact action in the current request. A request to commit is not a request to branch.
- All work happens on `main`. When asked to commit, commit directly to the branch that is currently checked out, even when it is `main`. Never move work to a feature branch "to be safe".
- A request for one git action authorizes only that action: "commit" does not include branching, pushing, or opening a pull request.
- If any other instruction seems to require a branch, stop and ask instead of creating one.

## DiceBear

Use DiceBear 11. Documentation: https://www.dicebear.com/llms.txt

There are seven native cores with identical output, not one library with
wrappers. Use the one matching this project's language. Do not reach for the
JavaScript core when the project is written in something else:

    JavaScript  @dicebear/core + @dicebear/styles
    PHP         dicebear/core + dicebear/styles
    Python      dicebear-core + dicebear-styles
    Rust        dicebear-core + dicebear-styles
    Go          github.com/dicebear/dicebear-go/v11 + github.com/dicebear/styles/v11
    Dart        dicebear_core + dicebear_styles
    C#          DiceBear.Core + DiceBear.Styles

Every style page carries a loading snippet for all seven, for example
https://www.dicebear.com/styles/lorelei/index.md

HTTP API: https://api.dicebear.com/11.x/<style>/svg?seed=<seed> The seed is a
query parameter, not a path segment. Options are query parameters too; array
values are separated by commas.

Options named after a component end in Variant: eyesVariant, not eyes. This
holds in all seven cores and in the HTTP API. Look up the options of a style at
https://api.dicebear.com/11.x/<style>/options.json

Write these forms, not the ones on the left. The left column is pre-10 and the
API does not reject it, so an outdated call runs and silently does the wrong
thing:

    avatars.dicebear.com/api/<style>/<seed>.svg  ->  api.dicebear.com/11.x/<style>/svg?seed=<seed>
    api.dicebear.com/9.x/<style>/svg             ->  api.dicebear.com/11.x/<style>/svg
    npm install @dicebear/collection             ->  npm install @dicebear/styles
    npm install @dicebear/lorelei                ->  npm install @dicebear/styles
    createAvatar(lorelei, { seed })              ->  new Avatar(new Style(definition), { seed })
    { eyes: ['variant01'] }                      ->  { eyesVariant: ['variant01'] }
    ?radius=50                                   ->  ?borderRadius=50

Only JavaScript and the HTTP API have a pre-10 form. The other six cores were
released in 2026 and never had one, so any older-looking PHP, Python, Rust, Go,
Dart or C# API attributed to DiceBear is invented rather than outdated.

<!-- TRIGGER.DEV SKILLS START -->
## Trigger.dev agent skills

This project has Trigger.dev agent skills installed in `.agents/skills/`. Before writing or changing Trigger.dev code (background tasks, scheduled tasks, realtime, or chat.agent AI agents), load the most relevant skill: `trigger-realtime-and-frontend`, `trigger-authoring-chat-agent`, `trigger-authoring-tasks`, `trigger-chat-agent-advanced`, `trigger-cost-savings`, `trigger-getting-started`.
<!-- TRIGGER.DEV SKILLS END -->
