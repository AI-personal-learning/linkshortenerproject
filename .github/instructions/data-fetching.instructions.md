---
description: Data fetching rules for the whole application. Data is fetched only in Server Components, through helper functions in the /data folder that wrap Drizzle ORM queries.
applyTo: "**/*.ts,**/*.tsx"
---

# Data fetching guidelines

## Core rules

1. **Data fetching happens exclusively in Server Components.** Never fetch data in Client Components (`"use client"`), via `useEffect`, SWR/React Query, or client-side `fetch` calls. If a Client Component needs data, fetch it in a parent Server Component and pass it down as props.
2. **All data access goes through helper functions in the `/data` folder** (project root, e.g. `data/links.ts`). Server Components call these helpers; they never query the database themselves.
3. **The helper functions wrap Drizzle ORM queries.** The `db` client (`@/db`) and the schema (`@/db/schema`) are imported only inside `/data` helpers.
4. **Never use Drizzle or raw SQL directly in Server Components.** No `db.select()`, `db.query`, `sql\`...\``, `eq()`, etc. in files under `app/` or `components/`, and no raw SQL strings anywhere outside `/data`.

## Helper function conventions

- Organize helpers by domain, one file per entity/feature (e.g. `data/links.ts`), exporting small, named async functions such as `getLinksByUserId(userId)`.
- Give functions explicit parameters and return types; return plain serializable data (no Drizzle query builders).
- Helpers are server-only: add `import "server-only";` at the top of each file in `/data` so they cannot be bundled into Client Components.
- Use the schema types from `@/db/schema` (`typeof table.$inferSelect` / `$inferInsert`) instead of redefining types by hand.
- Use Drizzle's parameterized query builders; never build SQL by string concatenation with user input.

## Auth and ownership

- Authentication is handled by Clerk (see `auth.instructions.md`). Get the `userId` with `await auth()` in the Server Component, then pass it to the helper.
- Every helper that reads user-owned data (e.g. shortened links) must take the Clerk `userId` and filter by it, so users only access their own records. Never trust a user id coming from the client.

## Example

```ts
// data/links.ts
import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { linksTable } from "@/db/schema";

export async function getLinksByUserId(userId: string) {
  return db.select().from(linksTable).where(eq(linksTable.userId, userId));
}
```

```tsx
// app/dashboard/page.tsx (Server Component)
import { auth } from "@clerk/nextjs/server";
import { getLinksByUserId } from "@/data/links";

export default async function DashboardPage() {
  const { userId } = await auth.protect();
  const links = await getLinksByUserId(userId);
  return <LinkList links={links} />;
}
```

## Checklist before finishing a data-related change

- [ ] Data is fetched only in Server Components; no client-side fetching.
- [ ] All queries live in helper functions under `/data`.
- [ ] No Drizzle imports (`@/db`, `drizzle-orm`) or raw SQL in `app/` or `components/`.
- [ ] User-owned data is filtered by the Clerk `userId`.
- [ ] `npm run lint` and `npx tsc --noEmit` pass.
