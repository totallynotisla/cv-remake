---
name: page-layering
description: "Building or refactoring Next.js pages with the page → contents → section component layering used in this repo: extracting section components from a page, creating a Contents orchestrator, moving data orchestration into it, and proving no JSX leaks into the page/contents layers. Use when writing a new route page, adding a homepage section, or migrating inline JSX out of page-level components."
---

# Page → Contents → Section layering

Playbook for the `rule://react-layering` constraint — this is the how-to, that rule is the norm.

## Architecture

```mermaid
graph TD
  P[page.tsx] --> C[Contents component]
  C --> S1[Section Block]
  C --> S2[Section Block]
  C --> S3[Section Block]
```

## File map

| Layer | Location | Ownership |
|---|---|---|
| Page | `src/app/**/page.tsx` | one Contents render, zero markup |
| Contents | `src/components/contents/*.tsx` | `<main>` + sections; data orchestration |
| Section | `src/components/sections/*.tsx` | one landmark's full markup |

## Conventions

1. Sections map 1:1 to landmarks (`<header id="hero">`, `<section id="projects">`, ...) in page order.
2. Section file naming: `<Area>Block.tsx`, default export, typed `Props` (`featured: ProjectType`, `entries: ProjectType[]`, ...).
3. Contents imports shared data and helpers (`Data`, `splitArray`) and drills typed props down; sections never import shared data.
4. Client components (Logo3D, Techstacks) may be imported inside sections — the layering is about markup ownership, not the server/client boundary.
5. `<main>` appears exactly once, in the Contents component.

## Recipe: migrate an inline-JSX page

1. Identify top-level landmarks — each `<header>` / `<section>` becomes one section component.
2. For each, create `src/components/sections/<Area>Block.tsx`; cut the landmark JSX in verbatim (imports included), replacing `Data[i]` accesses with typed props.
3. Create `src/components/contents/<Page>Contents.tsx`: `<main>` + section components in original order; move data slicing / `splitArray` here; pass props.
4. Slim `page.tsx` down to the single contents render. Drop now-unused imports (Image, Link, lucide icons, design/UI components).
5. Verify: `npx tsc --noEmit`, `npm run build`, and grep both `page.tsx` and the contents file for `className` — must be empty.

## Acceptance

- `page.tsx`: exactly one component render, no `className`.
- Contents: only `<main>` and section components, no section markup.
- Sections: all markup, presentational, typed props.