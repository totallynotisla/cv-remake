# Implementation Plan

Two tracks, executed in order:

1. **[REFACTOR REQUEST]** Migrate to `src/*` Next.js structure — [REFACTOR-src-migration.md](./REFACTOR-src-migration.md)
2. **[FEATURE]** Implement `.agents/DESIGN.md` design system (Tailwind + shadcn/ui) — [DESIGN-SYSTEM.md](./DESIGN-SYSTEM.md)

Refactor runs first: the design-system work edits `globals.css`, `tailwind.config.ts`, `layout.tsx`, and `components/ui/*` — all of which move during the refactor. Doing the refactor first avoids re-doing or rebasing every design phase.
