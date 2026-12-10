---
description: UI rules for the whole application. Every piece of user interface must be built from shadcn/ui components.
applyTo: "app/**/*.tsx,components/**/*.tsx,app/globals.css"
---

# UI guidelines (shadcn/ui only)

The **entire** user interface of this application must be built with shadcn/ui components. Do not hand-write UI that a shadcn component already covers.

## Core rules

1. **shadcn/ui first.** Before writing any markup, check whether a shadcn component exists (`npx shadcn@latest search @shadcn -q "<term>"`, or list `components/ui/`).
2. **No custom components unless strictly necessary.** Create one only when no shadcn component (or composition of them) can do the job. Prefer composing shadcn components directly in the page or feature file. Never wrap or duplicate a shadcn component just to rename it.
3. **Never hand-write files in `components/ui/`.** Add them with the CLI: `npx shadcn@latest add <component>`. Check `components/ui/` first so you don't re-add or import components that are not installed. Review the added files afterwards.
4. **Always use the shadcn skill** (`.agents/skills/shadcn/SKILL.md`) as the source of truth for the latest rules, and before creating, fixing, or using a component run `npx shadcn@latest docs <component>` and read the linked docs. Do not guess APIs.

## Project setup (verified with `npx shadcn@latest info`)

- Style `base-nova`, base **`base`** (Base UI, not Radix): custom triggers use the **`render`** prop, not `asChild`. See `.agents/skills/shadcn/rules/base-vs-radix.md`.
- Tailwind v4, global CSS in `app/globals.css` (edit this file only for theme tokens; never create another CSS file).
- Icons: `lucide-react`. Import path aliases: `@/components/ui/...`, `@/lib/utils`.
- Next.js App Router with RSC: add `"use client"` only to files that use state, effects, event handlers, or browser APIs.
- Auth UI comes from Clerk (`@clerk/nextjs`); style the surrounding layout with shadcn, but do not rebuild Clerk's own components.

## Styling

- Use semantic tokens (`bg-background`, `text-muted-foreground`, `bg-primary`). No raw colors (`bg-blue-500`) and no manual `dark:` color overrides.
- Use built-in variants and sizes (`variant="outline"`, `size="sm"`) before adding custom classes.
- `className` is for layout only (margin, width, flex, grid), never to override component colors or typography.
- Use `flex` + `gap-*` instead of `space-x-*` / `space-y-*`. Use `size-*` when width and height are equal. Use `truncate`.
- Use `cn()` from `@/lib/utils` for conditional classes.
- No manual `z-index` on overlays (Dialog, Sheet, Popover, etc.).

## Composition

- **Forms:** `FieldGroup` + `Field` + `FieldLabel` (+ `FieldDescription`/`FieldError`). Validation: `data-invalid` on `Field`, `aria-invalid` on the control. Group related checkboxes/radios in `FieldSet` + `FieldLegend`. Use `InputGroup` + `InputGroupInput`/`InputGroupAddon` for inputs with buttons or addons.
- **Cards:** full composition (`CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`).
- **Overlays:** `Dialog`, `Sheet`, `Drawer`, `AlertDialog` always need a title (`DialogTitle` etc.; use `className="sr-only"` if hidden). Use `AlertDialog` for destructive confirmations (e.g. deleting a link).
- **Groups:** items always inside their group (`SelectItem` in `SelectGroup`, `DropdownMenuItem` in `DropdownMenuGroup`, `CommandItem` in `CommandGroup`). `TabsTrigger` always inside `TabsList`. `Avatar` always has `AvatarFallback`.
- **Feedback:** `Alert` for callouts, `Empty` for empty states, `Skeleton` for loading placeholders, `Badge` for labels/status, `Separator` instead of `<hr>`/border divs, toast via the project's toast component (Base UI: `toast` component).
- **Loading buttons:** `Button` has no `isLoading`; compose `Spinner` + `data-icon` + `disabled`.
- **Data display:** `Table` for lists such as the user's shortened links, `Badge`, `Card`.
- **Icons in buttons:** `data-icon="inline-start"` / `"inline-end"`, with no sizing classes on the icon. Pass icons as component objects.
- **Option sets (2-7 choices):** `ToggleGroup`, not a loop of `Button`s with manual active state.

## When a custom component is acceptable

Only when all of these hold:

1. No shadcn component, block, or registry item covers the need (searched with the CLI).
2. Composing existing shadcn components inline is not enough (e.g. the same composition is repeated in several places or needs its own state/logic).
3. The custom component is itself built from shadcn components and follows every rule above.

Place it in `components/` (not `components/ui/`) and keep it small.

## Checklist before finishing a UI change

- [ ] Every UI element is a shadcn component (or a composition of them).
- [ ] New shadcn components were added via the CLI and the added files were reviewed.
- [ ] No raw colors, `space-*`, `w-* h-*` pairs, or custom-styled `div`s that replace `Alert`, `Badge`, `Empty`, `Skeleton`, `Separator`.
- [ ] Dialogs/sheets have titles; forms use `FieldGroup`/`Field`.
- [ ] `npm run lint` and `npx tsc --noEmit` pass.
