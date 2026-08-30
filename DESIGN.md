# DESIGN.md — Portfolio Design System

Last updated: 2026-08-30

---

## 1. Visual Theme & Atmosphere

**Philosophy:** editorial minimalism with a calm accent. The structural system is strict black/white high-contrast — sections alternate full-bleed pure black and pure white. A single muted lavender accent carries all semantic signal (availability, active state, status) without competing with the monochrome backbone. Typography does the heavy lifting at every scale; color is restrained.

**Mood keywords:** calm, confident, editorial, restrained, present.

**One-line tone-setter:** "Black-and-white confidence, one calm color for everything that matters."

---

## 2. Color Palette & Roles

```css
:root {
  /* Structural */
  --pure-black:  #000000;   /* dark section bg */
  --bone-white:  #ffffff;   /* light section bg, primary text on dark */
  --obsidian:    #080707;   /* near-black ink on light surfaces */

  /* Neutral scale */
  --fog:   #c8c8c8;   /* inactive/placeholder states */
  --slate: #383838;   /* one-off mid-dark fills (e.g. photo placeholder) */

  /* Accent — one calm color */
  --lavender: #A594C4;   /* HSL 261 29% 67% — muted purple-violet */

  /* Shadcn semantic tokens */
  --primary:            261 29% 67%;   /* lavender */
  --primary-foreground: 0 7% 3%;       /* near-black */
  --accent:             261 29% 67%;   /* lavender */
  --ring:               261 29% 67%;   /* lavender focus ring */
}
```

### Roles

| Token | Role |
| --- | --- |
| `pure-black` | Dark section canvas (Hero, About, Techstacks, Contact, CTA, Footer, TopBar) |
| `bone-white` | Light section canvas + primary text on dark + solid CTA buttons |
| `obsidian` | Ink color on light sections (text, borders, active filter underline) |
| `fog` | Inactive/placeholder fills, dimmed borders |
| `lavender` | **Sole accent** — availability indicator, Journey active badge, Journey spine, focus rings |

### Contrast

- `lavender` (#A594C4) on `pure-black` (#000000): ~7.5:1 — passes WCAG AAA.
- `bone-white` (#ffffff) on `pure-black` (#000000): 21:1.
- `obsidian` (#080707) on `bone-white`: ~21:1.

### Rules

- Sections alternate full-bleed **pure-black** and **pure-white** — no gray or off-white section backgrounds.
- Text is always the inverse of its section background. No colored body text.
- `lavender` appears only as a status/signal color — never as a section background, never in paragraph copy.
- Opacity variants of `bone-white` and `obsidian` handle secondary/tertiary text hierarchy (`/50`, `/30`, `/15`).

---

## 3. Lavender Usage Map

Lavender has one semantic meaning site-wide: **presence / availability / active state**.

| Surface | Element | Usage |
| --- | --- | --- |
| TopBar (fixed nav) | `WORK ●` dot | `fill-lavender text-lavender` — visible on every scroll position |
| HeroBlock | `[AVAILABLE]` BracketTag chip | First content after 3D logo — signals open status immediately |
| JourneyBlock | Timeline spine SVG | `text-lavender/70` stroke — the animated path drawn as user scrolls |
| JourneyBlock | Active entry numbered badge | `background: #A594C4`, `color: #F5F3EE` — GSAP-animated via `C.activeBadgeBg` |
| SiteFooter | `● Available for work` | `bg-lavender` dot + `text-lavender` label alongside copyright |
| Global | Focus rings, `--ring` | Lavender via shadcn `--ring` token |

---

## 4. Typography

### Font stack

Three faces in use — display, sans, mono — all via CSS variables:

```css
--font-display: /* set in layout — large display headlines */
--font-sans:    /* body copy */
--font-mono:    /* labels, captions, nav, badges, buttons */
```

### Scale

| Token | Size | Line-height | Letter-spacing | Use |
| --- | --- | --- | --- | --- |
| `caption` | 10px | 1 | 0.86px | Eyebrow labels, badges, meta |
| `body` | 16px | 1.4 | 0 | Paragraph copy |
| `subheading` | 18px | 1.4 | -0.9px | Supporting copy |
| `heading-sm` | 32px | 1 | 1.344px | Section H2 variants |
| `heading` | 48px | 1 | 2.016px | CTA display text |
| fluid display | `clamp(3.5rem, 9vw, 9rem)` | 0.82 | -0.07em | Journey section H2 |
| fluid display | `clamp(1.6rem, 2.8vw, 3rem)` | 0.9 | -0.055em | Journey entry role names |
| hero | `text-5xl` | none | -0.06em | Hero H1 |
| CTA headline | `7vw` (desktop) | 1.25 | 0.042em | FinalCTABlock |

### Rules

- Nav, labels, buttons, captions: `font-mono`, uppercase, `tracking-[0.086em]`, weight 500–600.
- Body: `font-sans`, sentence case.
- Display/headlines: `font-display`, uppercase where used in CTA/Journey.
- No serif faces. No script faces. No bold (700+) display weights.

---

## 5. Image as Texture — CTA Headline Masking

The FinalCTABlock headline ("Have an Idea? Let's Make It Real.") uses `background-clip: text` to show a stock image through the letterforms.

```tsx
// Applied to the <p> wrapper — all words share one continuous background
style={{
  backgroundImage: "url('https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=1920&q=80')",
  backgroundSize: "cover",
  backgroundPosition: "center",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
}}
```

**Image selection criteria:**

- High luminance (mid-to-bright) so text reads against the black section background.
- Rich tonal variation for visual interest across different letterforms.
- Tonal palette that harmonizes with lavender (aurora/cosmic images work well).
- Do not use dark/low-luminance images — clipped text becomes invisible against black.

**Structure constraint:** `overflow: hidden` must NOT be on the clipped element itself. The child `<span className="overflow-hidden">` wrappers for GSAP slide-up reveals are fine — the clip is on the parent `<p>`.

---

## 6. Component Patterns

### TopBar

- Transparent over hero, `bg-pure-black border-b border-bone-white/15` on scroll.
- Logo: `font-mono`, 10px, semibold, uppercase, `text-bone-white`.
- Nav links: `font-mono`, 11px, medium, uppercase, `text-bone-white`.
- `WORK` link carries lavender `<Circle>` dot — availability signal.
- CTA button: `bg-bone-white text-pure-black`, 4px radius, 14px mono.
- TimeBadge: `border-bone-white/30` outlined pill, bone-white text.

### Buttons

```css
/* Primary — solid, on dark sections */
bg-bone-white text-obsidian rounded-[4px] px-[28px] py-[20px]
font-mono text-[11px] font-semibold uppercase tracking-[0.086em]
hover:opacity-80

/* Outline — on dark sections */
border border-bone-white/30 text-bone-white rounded-[4px]
hover:bg-bone-white hover:text-obsidian

/* No drop shadows. No colored buttons. */
```

### FloatingCTA

Fixed bottom-right pill: `bg-bone-white border-pure-black text-obsidian`. Black icon square inset. Always visible.

### BracketTag

`font-mono`, 10–11px, semibold, uppercase, `tracking-[0.086em]`. Renders `[content]`. Used for eyebrow labels. Lavender variant signals status (`text-lavender`), dim variant signals metadata (`text-bone-white/50` or `text-obsidian/45`).

### JourneyBlock (timeline)

- Light section (`bg-bone-white`).
- SVG spine: GSAP-drawn path, `text-lavender/70` stroke.
- Numbered badge: GSAP-animated between `{ bg: transparent, border: obsidian/30 }` (inactive) and `{ bg: lavender, color: #F5F3EE }` (active).
- Type tag (`jb-tag`): same GSAP transitions, border pill.
- Row collapse: past rows collapse height to 0; active row expands.

### SiteFooter

`bg-pure-black`, `py-48`. Bottom bar has copyright in `text-bone-white/30` and `● Available for work` in lavender. No warm gradient wash — footer is pure black to end of page.

---

## 7. Layout Principles

- **Grid:** `max-w-[80rem]` container, `px-4` mobile / `px-10` desktop.
- **Breakpoints:** desktop ≥1024px (`md:`), tablet ≤768px (`tablet:`), phone ≤640px (`phone:`).
- **Spacing scale:** 4 / 8 / 10 / 16 / 20 / 24 / 48 / 80 / 100px.
- **Section rhythm:** full-bleed black/white alternation; each section one statement.
- **Section padding:** `py-100` (100px) standard; Journey uses custom sticky layout.

---

## 8. Depth & Elevation

Flat — no drop shadows anywhere.

- Translucent overlays: `rgba(bone-white, 0.15–0.30)` over imagery.
- `backdrop-filter: blur(8px)` on floating controls over photographic backgrounds only.
- No shadows on cards, buttons, nav, or any layout element.

---

## 9. Animation & Motion

**Tier: L3 (GSAP).** GSAP + ScrollTrigger used for all non-trivial motion.

| Pattern | Implementation |
| --- | --- |
| Section entrance | `gsap.fromTo` fade + `translateY(24px → 0)`, stagger 0.1s, `power3.out` |
| Hero headline cycle | GSAP timeline, rotating headline groups |
| Journey timeline | ScrollTrigger pin + scrub; SVG path `strokeDashoffset` draw; row height/opacity GSAP |
| CTA word reveal | `yPercent: 110 → 0` per word, stagger 0.09s, `power3.out` |
| Nav scroll state | CSS `transition: background-color 0.3s ease` |
| Hover | CSS `transition: opacity 0.2s ease` — dim to 0.7–0.85 |

```css
@media (prefers-reduced-motion: reduce) {
  * { transition-duration: 0.01ms !important; animation: none !important; }
}
```

ScrollTrigger reduced-motion path: all rows initialized to full opacity, no scrub.

---

## 10. Do's and Don'ts

**Do:**

1. Alternate full-bleed black and white sections — no intermediate grays.
2. Use `lavender` only as a status/signal color — one meaning, used consistently.
3. Keep nav, labels, and captions in `font-mono` uppercase with `tracking-[0.086em]`.
4. Apply `bg-clip: text` image masking only on display headlines, not body copy.
5. Use high-luminance images for text masking — dark images disappear against `pure-black`.
6. Round large cards generously (`border-radius: 30px`) — keep buttons tight (4px).
7. Let GSAP handle all multi-step motion; CSS transitions for single-property hover/scroll states.
8. Keep vertical rhythm generous — `py-80` minimum between landmark sections.

**Don't:**

1. Don't add drop shadows to anything — the system is fully flat.
2. Don't use `lavender` as a section background or in paragraph text.
3. Don't introduce additional accent colors — one accent, one meaning.
4. Don't apply `overflow: hidden` to the element carrying `background-clip: text`.
5. Don't bold display headlines — the system uses 300–400 weight at large sizes.
6. Don't use serif or decorative typefaces.
7. Don't autoplay carousels or use scroll-jacking — motion is always user-initiated or scroll-triggered.
8. Don't mix uppercase labels with sentence-case copy inside the same component.
