---
description: Authentication rules for the whole application. All authentication is handled exclusively by Clerk.
applyTo: "**/*.ts,**/*.tsx"
---

# Authentication guidelines (Clerk only)

All authentication and authorization in this application is handled by **Clerk** (`@clerk/nextjs`). Authentication must **never** be implemented any other way.

## Core rules

1. **Clerk is the only auth provider.** Do not add or use NextAuth/Auth.js, Better Auth, Lucia, Supabase Auth, Firebase Auth, custom JWT/session/cookie handling, hand-written password hashing, or any other auth library or homegrown mechanism.
2. **Always use the `clerk-nextjs-patterns` skill** (`.agents/skills/clerk-nextjs-patterns/SKILL.md`) whenever generating or changing any Clerk-related code (middleware/`proxy.ts`, `auth()`, `ClerkProvider`, Server Actions, Route Handlers, caching, client hooks). Read the matching file in `.agents/skills/clerk-nextjs-patterns/references/` before writing code. Do not guess Clerk APIs.
3. **Do not build your own sign-in/sign-up/profile UI or user table for credentials.** Use Clerk's components (`SignInButton`, `SignUpButton`, `UserButton`, `Show`, etc.). Style only the surrounding layout with shadcn/ui (see `ui.instructions.md`).
4. **Never store or handle passwords, tokens, or sessions manually.** Identify users only via the Clerk `userId`.

## Server vs client

- **Server** (Server Components, Server Actions, Route Handlers): `await auth()` from `@clerk/nextjs/server` (it is async).
- **Client Components**: hooks such as `useAuth()` / `useUser()` from `@clerk/nextjs`.
- Never mix them: no server imports in Client Components, no hooks in Server Components.

## Route and data protection

- `proxy.ts` (Next.js 16 replacement for `middleware.ts`) keeps a **bare** `clerkMiddleware()`. Do not add `createRouteMatcher` (deprecated in `@clerk/nextjs` 7).
- Protect every page, Route Handler, and Server Action explicitly with `await auth.protect()` (or check `isAuthenticated` / `userId` where a custom response is needed). Do not rely on middleware alone.
- Route Handlers: return `401` when unauthenticated and `403` when authenticated but not permitted (see `references/api-routes.md`).
- Every database query on user-owned data (e.g. shortened links) must be scoped by the Clerk `userId` so users can only read or modify their own records. Store the Clerk `userId` as the owner column; never trust a user id sent from the client.
- Never fetch user-specific data inside shared/global caches; follow `references/caching-auth.md`.

## Environment

- Keys come from `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` in `.env.local`. Never hardcode or commit them.

## Checklist before finishing an auth-related change

- [ ] Only Clerk is used for authentication; no other auth library or custom mechanism was introduced.
- [ ] The `clerk-nextjs-patterns` skill and the relevant reference file were followed.
- [ ] Server code uses `await auth()` / `auth.protect()`; client code uses Clerk hooks/components.
- [ ] Every protected page, Route Handler, and Server Action checks auth itself.
- [ ] Data access is scoped to the Clerk `userId`.
- [ ] `npm run lint` and `npx tsc --noEmit` pass.
