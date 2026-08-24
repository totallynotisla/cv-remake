# [FEATURE] Design System Implementation

Source: `.agents/DESIGN.md`. Stack: Tailwind v3.4 (repo) + existing shadcn/ui setup (new-york style, CSS variables). Runs after [REFACTOR-src-migration.md](./REFACTOR-src-migration.md) — all paths below are post-refactor (`src/`).

## Decisions

1. **Tailwind version:** stay on v3. The `@theme` snippet in the design brief is Tailwind v4 syntax; tokens are translated into `tailwind.config.ts` `theme.extend` + CSS variables instead. A v4 upgrade adds risk with no payoff here.
2. **FK Raster Grotesk** is a commercial trial font and no file exists in the repo. Use the documented fallback **Archivo Black** via `next/font/google`. The real `.woff2` can be dropped into `src/app/fonts/` later and swapped via `next/font/local` without touching consumers.

## Phase 1 — Fonts

- Remove the Google `@import` (DM Sans, Poppins, Fira Code) from `src/app/globals.css`.
- Load via `next/font` in `src/app/layout.tsx`:
  - `Archivo Black` 400 → `--font-display`
  - `IBM Plex Mono` 500/600 → `--font-mono`
  - `Be Vietnam Pro` 400 → `--font-sans`
  - `Inter` 500 → `--font-button`
- Expose each as a CSS variable on `<html>` / `<body>` className.

## Phase 2 — Color tokens

- `tailwind.config.ts` → `theme.extend.colors`:
  - `acid-lime: #ebff00`, `obsidian: #080707`, `pure-black: #000000`, `bone-white: #ffffff`, `fog: #c8c8c8`, `slate: #383838`.
- Remap shadcn HSL variables in `src/app/globals.css`:
  - `:root` (light canvas): `--background` = bone white, `--foreground` = obsidian, `--primary` = acid lime, `--primary-foreground` = obsidian, `--muted` = fog, `--border` = pure black, `--ring` = acid lime.
  - `.dark` (dark canvas): `--background` = obsidian, `--foreground` = bone white, `--card` = slate.
- Dark mode is a **section flip**, not a global toggle: apply the `.dark` class to dark `<section>` elements (`darkMode: ["class"]` already configured — works as-is).

## Phase 3 — Type scale, spacing, radii

- `fontSize` (size / line-height / letter-spacing tuples):
  - `caption`: 10px / 1 / 0.86px
  - `body`: 16px / 1.4
  - `subheading`: 18px / 1.4 / -0.9px
  - `heading-sm`: 32px / 1 / 1.344px
  - `heading`: 48px / 1 / 2.016px
- `spacing` extend: 4, 8, 10, 16, 20, 24, 48, 80, 100 (px values, keep Tailwind defaults alongside).
- `borderRadius` — strict 3-tier per spec (no intermediate values):
  - `ui: 4px` (buttons, tags, outlined actions)
  - `image: 24px` (images, cards)
  - `pill: 72px` + `pill-lg: 84px` (pills)
- Font family utilities: `font-display`, `font-mono`, `font-sans`, `font-button` wired to the Phase 1 CSS variables.

## Phase 4 — shadcn/ui component restyle + new components

Restyle existing `src/components/ui/*` onto the token system, then add design components:

| Component | Spec |
|---|---|
| `Button` (restyle) | 4px radius; variants: `lime` (acid-lime fill, obsidian text, Inter 500) and `outline` (1px obsidian/bone-white border, transparent, IBM Plex Mono 600 uppercase 0.086em tracking) |
| `Badge` → pill | 72–84px radius, acid-lime fill, 11px IBM Plex Mono 600 uppercase — base for Time Status Badge |
| `BracketTag` (new) | 10–11px IBM Plex Mono 600 uppercase, 0.086–0.109em tracking, literal `[...]` wrapper, no background/border |
| `SectionHeading` (new) | `font-display`, 48px (32px sub-sections), uppercase, lh 1, tracking 0.042em |
| `ProjectCard` (new) | full-width image, 24px radius, 1px pure-black border; header row: 14px IBM Plex Mono 500 name left / year right; no card background |
| `VideoWatchCard` (new) | ~180px wide, 4px radius, 1px obsidian border, thumbnail + bottom strip label + `[WATCH] ↗` |
| `OutlinedActionButton` (new) | 1px border, 4px radius, 4/16px padding, 11px IBM Plex Mono 600 uppercase + copy icon |
| `SocialLink` (new) | 16–20px icon + 11px IBM Plex Mono 600 uppercase, opacity-only hover |

## Phase 5 — Layout chrome

- `TopBar` (new): fixed three-zone header — left brand `[ALEJANDRO MEJIAS]` (10px mono 600, 0.109em tracking), center nav links (11px mono 500), right `TimeBadge`; transparent background, 48px vertical padding.
- `TimeBadge` (new): acid-lime pill, live local time (`MEL(AU) 4:33 PM`), 11px mono 600 uppercase, 4/8px padding, pill radius.
- `FloatingCTA` (new): acid-lime pill, 24px circular avatar + `BOOK A CALL ↗`, fixed bottom-right, 84px radius, shadow `0 4px 12px rgba(0,0,0,0.15)`.
- `CornerTab` (new): right-edge vertical strip, rotated 90°, 11px mono 600, 1px obsidian left border.
- `ScrollIndicator` (new): centered hero-bottom `SCROLL ↓`, 10–11px mono 600.
- Page skeleton in `layout.tsx`: edge-to-edge (no max-width container), light/dark section canvas flip via `.dark` sections, 48px section gap.

## Phase 6 — Migrate existing master components

- Update `src/components/master/*` (Navbar, Footer, Project, FormEmail, Gallery, …) onto the new tokens and components.
- Replace Navbar with `TopBar`; keep Sheet-based mobile nav restyled to tokens.
- Remove legacy theme remnants: old font classes (`.fcode`, `.poppins`), old HSL palette, `hero-pattern` background.

## Phase 7 — Verify

1. `npm run build` + `npm run lint`.
2. Visual pass on `/`, `/projects`, `/projects/[detail]` against DESIGN.md Do's/Don'ts:
   - Acid lime only on time badge, Book-a-Call CTA, avatar pills — never section backgrounds.
   - Radii only 4px / 24px / 72–84px.
   - No shadows/blurs/gradients except the two specified elevations.
   - Body text never above 18px; headings only in display font.
   - Obsidian-on-bone / bone-on-obsidian pairing, never mixed.
