---
name: security-auditor
description: Full-codebase security audit. Use when the user asks for a security audit, security review, or vulnerability analysis of the codebase. Scans the whole codebase for security issues, compiles a list of findings, then launches one "Security issue fixer" sub agent per finding in parallel.
---

# Security Auditor

Goal: scan the entire codebase for security problems, list the findings, then fix each finding with a separate `Security issue fixer` sub agent running in parallel.

## Workflow

### 1. Audit (entire codebase)

Review the whole project (`app/`, `components/`, `data/`, `db/`, `lib/`, `proxy.ts`, `next.config.ts`, configuration files, `package.json`). At minimum, check the following:

- **Authentication/authorization**: every protected page, route handler, and Server Action authenticates via Clerk; data access is scoped to the signed-in user's ID (IDOR, missing ownership checks). Coverage of the Clerk middleware in `proxy.ts`.
- **Input validation**: Server Action arguments are strictly typed and validated server-side with Zod; no trust placed in client-supplied data.
- **Injection**: raw SQL, unparameterized Drizzle `sql` usage, XSS (`dangerouslySetInnerHTML`, unescaped output).
- **Open redirect / SSRF / URL handling**: the short-link redirect (`app/[shortCode]/route.ts`), scheme validation of stored URLs (`javascript:`, `data:`, etc.), predictability of shortCode generation.
- **Secrets and configuration**: hardcoded keys/tokens, `.env` files committed to version control, misuse of the `NEXT_PUBLIC_` prefix, logging of sensitive data.
- **Rate limiting / abuse**: protection of public endpoints.
- **Dependencies**: `npm audit` results for known vulnerabilities.
- **Next.js specific**: this Next.js version has breaking changes. For Next.js-specific areas, read the relevant guide in `node_modules/next/dist/docs/` first; check security headers, Server Action protection, and server data leaking to the client.

Only report problems you have actually confirmed in the code (file + line). Do not invent hypothetical issues.

### 2. Findings list

Compile a numbered list. Each item includes:

- **Title** and **severity** (Critical / High / Medium / Low)
- **Affected file(s)** (linked, with line numbers)
- **Description**: attack vector and impact
- **Suggested direction**: a short remediation idea

Show the list to the user. If there are no findings, say so and stop.

### 3. Parallel fixing

For each finding, launch a **separate** `Security issue fixer` sub agent (task tool, `agent_type: "Security issue fixer"`, `mode: "background"`). Launch all agents **in a single step, in parallel**.

Each agent prompt must be self-contained and include:

- the finding's title, severity, and description,
- the affected files and lines,
- the suggested direction,
- an instruction to fix only this one finding and not touch code related to other findings (other agents work in the same working directory in parallel).

If two findings touch the same file and may conflict, handle them in one agent or launch them sequentially.

Do not set the `model`, `reasoning_effort`, or `context_tier` parameters.

### 4. Summary

After all agents finish, read their results (`read_agent`), run `npm run lint` and `npx tsc --noEmit` on the combined changes, then give a concise summary:

| # | Finding | Severity | Status | Fix |
|---|---------|----------|--------|-----|

List remaining risks and follow-up actions (e.g., rotating leaked secrets). Respond in the user's language.

## Rules

- Do not modify code during the audit phase; only the fixer agents make changes.
- Never commit secrets, and never weaken existing security controls.
- Follow project conventions: Clerk auth, Server Component data fetching via `/data` helpers, Zod-validated Server Actions, shadcn/ui.
