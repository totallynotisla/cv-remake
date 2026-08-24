---
name: react-layering
description: "React page architecture in this repo — page components (app/**/page.tsx) render a single Contents component and nothing else; Contents components (src/components/contents/*) compose section components inside <main> with no markup of their own; section components (src/components/sections/*) own all section markup and receive data via typed props. Use when writing, editing, or reviewing any page, contents, or section component."
alwaysApply: true
---

# React component layering

All pages follow a strict three-layer composition. Markup flows top-down; no layer skips to raw JSX below it.

## Layer 1 — Page (`src/app/**/page.tsx`)

- MUST NOT contain JSX markup: no `className`, no `<section>`/`<header>`/`<div>`, no design/UI component imports.
- MUST render exactly one Contents component (e.g. `<HomepageContents />`) and nothing else.
- Data orchestration that only produces props for the contents component belongs in Layer 2, not the page.

## Layer 2 — Contents (`src/components/contents/*`)

- MUST NOT contain section markup: only the `<main>` wrapper and section components.
- OWNS data orchestration: slicing shared data (`Data`), `splitArray`, and computing props for sections.
- Passes data to sections as typed props. Sections MUST NOT import `Data` or `splitArray` themselves.

## Layer 3 — Section (`src/components/sections/*`)

- OWNS all markup for exactly one page landmark (`<header>`, `<section>`).
- Presentational: receives data via typed props (e.g. `featured: ProjectType`, `entries: ProjectType[]`), derives nothing beyond its own section.
- Naming: `<Area>Block` (HeroBlock, FeaturedWorkBlock, ...) matching the page's landmark order, one file per landmark.

## Required proof

- `npx tsc --noEmit` passes.
- No `className` appears in any `src/app/**/page.tsx` or contents component; page files contain only the contents render.
- `npm run build` compiles all routes.