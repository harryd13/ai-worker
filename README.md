# Next.js template

This is a Next.js template with shadcn/ui.

## Neon and Drizzle

Keep the pooled `DATABASE_URL` and direct `DATABASE_URL_UNPOOLED` in
`.env.local`. Set the pooled URL on the app host and provide the direct URL
where you run Drizzle Kit. Keep both server-side.

Import `getDb` from `@/db` in server code. The first call creates a shared
Postgres pool. Define tables in `db/schema.ts`, confirm the target Neon branch,
and apply changes with `npm run db:push`. This project uses direct schema pushes
only. Use `npm run db:studio` to browse data.

## Adding components

To add components to your app, run the following command:

```bash
npx shadcn@latest add button
```

This will place the ui components in the `components` directory.

## Using components

To use the components in your app, import them as follows:

```tsx
import { Button } from "@/components/ui/button";
```
