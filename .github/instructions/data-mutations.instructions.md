---
description: Data mutation rules for the whole application. Data is modified only through Server Actions with strictly typed, Zod-validated arguments, called from Client Components, which delegate to helper functions in the /data folder that wrap Drizzle ORM queries.
applyTo: "**/*.ts,**/*.tsx"
---

# Data mutation guidelines

## Core rules

1. **All data mutations (insert, update, delete) are performed exclusively through Server Actions.** No mutations in Route Handlers, Server Components, or client-side `fetch` calls.
2. **Server Actions must accept strictly typed arguments.** Never use `FormData` (or `unknown`/`any`) as a parameter type. Use explicit object/primitive types, e.g. `createLink(input: CreateLinkInput)`.
3. **Server Actions are invoked from Client Components** (`"use client"`), e.g. from event handlers or `useTransition`, passing typed values (not a `<form action>` with `FormData`).
4. **Server Actions call helper functions in the `/data` folder** (project root, e.g. `data/links.ts`) for all database interaction. The helpers wrap the Drizzle ORM queries (see `data-fetching.instructions.md` for helper conventions).
5. **Server Actions never run raw SQL and never touch Drizzle directly.** No imports of `@/db`, `@/db/schema`, or `drizzle-orm`, and no `db.insert()`, `db.update()`, `db.delete()`, `sql\`...\`` in action files.
6. **All data passed to a Server Action must be validated with Zod.** Define a Zod schema, derive the argument type with `z.infer`, and run `schema.parse` / `schema.safeParse` on the input before doing anything else. Treat all arguments as untrusted, even though they are typed.

## Server Action conventions

- Colocate actions in an `actions.ts` file next to the route that uses them (e.g. `app/dashboard/actions.ts`), with `"use server";` at the top of the file.
- Keep Zod schemas and inferred types next to the action (or in a shared non-`"use server"` file if the Client Component needs them); export only async functions from `"use server"` files.
- Order of operations in every action: (1) authenticate, (2) validate input with Zod, (3) call the `/data` helper, (4) revalidate (`revalidatePath` / `revalidateTag`) if needed, (5) return a result.
- Return plain serializable results, preferably a discriminated union such as `{ success: true, data } | { success: false, error }`, instead of throwing for expected validation errors.
- Never trust a user id sent from the client; derive it from Clerk on the server.

## Auth and ownership

- Authentication is handled by Clerk (see `auth.instructions.md`). Every Server Action must call `await auth.protect()` (or check `userId` from `await auth()`) itself.
- Pass the Clerk `userId` to the `/data` helper, and make update/delete helpers filter by both the record id and `userId`, so users can only modify their own records.

## Helper conventions for mutations

- Mutation helpers live in `/data`, start with `import "server-only";`, have explicit parameter and return types, and use schema types from `@/db/schema` (`$inferInsert` / `$inferSelect`).
- Use Drizzle's parameterized query builders; never build SQL by string concatenation.

## Example

```ts
// data/links.ts
import "server-only";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { linksTable } from "@/db/schema";

export async function insertLink(values: typeof linksTable.$inferInsert) {
  const [link] = await db.insert(linksTable).values(values).returning();
  return link;
}

export async function deleteLink(id: number, userId: string) {
  await db
    .delete(linksTable)
    .where(and(eq(linksTable.id, id), eq(linksTable.userId, userId)));
}
```

```ts
// app/dashboard/actions.ts
"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { insertLink } from "@/data/links";

const createLinkSchema = z.object({
  url: z.string().url(),
  slug: z.string().min(1).max(64),
});

export type CreateLinkInput = z.infer<typeof createLinkSchema>;

export async function createLink(input: CreateLinkInput) {
  const { userId } = await auth.protect();

  const parsed = createLinkSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false as const, error: z.flattenError(parsed.error) };
  }

  const link = await insertLink({ ...parsed.data, userId });
  revalidatePath("/dashboard");
  return { success: true as const, data: link };
}
```

```tsx
// components/create-link-form.tsx (Client Component)
"use client";

import { useTransition } from "react";
import { createLink } from "@/app/dashboard/actions";

export function CreateLinkForm() {
  const [isPending, startTransition] = useTransition();

  function onSubmit(values: { url: string; slug: string }) {
    startTransition(async () => {
      const result = await createLink(values);
      // handle result.success / result.error
    });
  }

  // ...build the UI with shadcn/ui components (see ui.instructions.md)
}
```

## Checklist before finishing a mutation-related change

- [ ] Every mutation goes through a Server Action; none through Route Handlers or client `fetch`.
- [ ] Action parameters are explicitly typed; no `FormData`, `any`, or `unknown` parameter types.
- [ ] Actions are called from Client Components.
- [ ] Input is validated with Zod inside the action, before any other logic.
- [ ] The action authenticates with Clerk and passes `userId` to the helper.
- [ ] Database access lives only in `/data` helpers; no `@/db`, `drizzle-orm`, or raw SQL in actions, `app/`, or `components/`.
- [ ] `npm run lint` and `npx tsc --noEmit` pass.
