# [REFACTOR REQUEST] `src/*` Migration

## Context findings

- All imports use the `@/*` alias, resolved via `tsconfig.json` `paths: {"@/*": ["./*"]}` — the move is config-driven with almost no code edits.
- One exception: `@/public/assets/hero-image.png` in `app/page.tsx`. `public/` must stay at the repo root (Next.js requirement), so this import breaks when `@/*` is remapped to `./src/*`. Fix via an extra path mapping (below), no source edit needed.
- CI (`.github/workflows/*`) and `Dockerfile` copy only `.next`, `node_modules`, `package.json`, `public`, `ecosystem*.js` — no references to source directories. Untouched.

## Phase R1 — Move directories

```bash
mkdir src
git mv app components hooks lib src/
```

- `public/`, `next.config.js`, and all root configs stay in place.
- `git mv` preserves file history.

## Phase R2 — Config updates

- **tsconfig.json**
  - `paths`: `"@/*": ["./src/*"]` and add `"@/public/*": ["./public/*"]`.
- **tailwind.config.ts**
  - `content` globs → `./src/**/*.{js,ts,jsx,tsx,mdx}` (drop the stale `./pages/**` entry).
- **components.json** (shadcn)
  - `tailwind.css` → `src/app/globals.css`.
  - Aliases (`@/components`, `@/lib`, `@/hooks`, …) keep working through the tsconfig paths; the shadcn CLI will write new components into `src/components/ui` automatically.

## Phase R3 — Import fixes

- `src/app/page.tsx`: `@/public/assets/hero-image.png` keeps working via the new `@/public/*` mapping — no edit.
- Relative imports (`../ui/card`, `./data`, …) move together with their files — no edits.
- Sweep for any hardcoded root-relative imports: grep `@/app|@/components|@/lib|@/hooks` — all must resolve through tsconfig paths.

## Phase R4 — Verify

1. `npm run build` — types and routes compile.
2. `npm run lint`.
3. `npm run dev` — exercise `/`, `/projects`, `/projects/[detail]`, `/api/sitemap`, and the 404 page.
4. `docker build .` — confirm the `COPY . .` + build path still passes.

**Edit surface:** 4 moved directories, 3 config files, 0–1 source edits.
