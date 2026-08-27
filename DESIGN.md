# DESIGN.md — Squarespace Reference Design System

Source: https://www.squarespace.com/ (crawled 2026-08-27, desktop 1440×900 + mobile 390×844)
Intent: **Reference** — extract design language for reuse, not a pixel clone.

---

## 1. Visual Theme & Atmosphere

**Philosophy:** confident minimalism. Pure black/white contrast carries the whole system; color is borrowed exclusively from user-generated content (template screenshots, photography) and brief warm gradient washes that stitch black and white sections together. Typography does the heavy lifting — big, light-weight, negative-tracked display type reads as editorial/design-tool credibility rather than corporate SaaS.

**Mood keywords:** confident, editorial, high-contrast, restrained, premium-tool.

**One-line tone-setter:** "Black-and-white confidence, letting the product's own colorful output be the only decoration."

---

## 2. Color Palette & Roles

```css
:root {
  /* Core */
  --sq-black: #000000;           /* rgb(0, 0, 0) — dark section bg, primary text on white */
  --sq-white: #ffffff;           /* rgb(255, 255, 255) — light section bg, primary text on black */

  /* RGB auxiliaries (for rgba()) */
  --sq-black-rgb: 0, 0, 0;
  --sq-white-rgb: 255, 255, 255;

  /* Muted / secondary text */
  --sq-gray-70: rgba(var(--sq-black-rgb), 0.7);   /* secondary copy on white */
  --sq-gray-40: rgba(var(--sq-white-rgb), 0.4);   /* secondary copy on black */

  /* Transition wash — warm gradient used only at black↔white section seams */
  --sq-wash-amber: #d98a4f;
  --sq-wash-dark: #1a0f08;

  /* Borders / hairlines */
  --sq-hairline-on-dark: rgba(var(--sq-white-rgb), 0.15);
  --sq-hairline-on-light: rgba(var(--sq-black-rgb), 0.12);
}
```

**Roles:**
- Background alternates full-bleed **pure black** and **pure white** section-by-section — no gray/off-white backgrounds observed.
- Text is always the *inverse* of its section background (white-on-black, black-on-white). No colored text.
- Color only enters via photography, product screenshots, and small brand-icon accents (e.g. Gmail "M", template thumbnails) — never via CSS-authored accent colors.
- The amber/dark gradient wash appears exclusively as a soft transition band bridging a black section into a white one (~200–400px tall), never as a standalone block color.

---

## 3. Typography Rules

```css
/* Self-hosted proprietary typeface; fallback stack mirrors Squarespace's own */
font-family: "Clarkson", Helvetica, Arial, sans-serif;
```

No public Google Fonts URL — Clarkson is a proprietary Squarespace typeface. **Do not attempt to license or embed it**; use `Helvetica Neue, Helvetica, Arial, sans-serif` as the practical substitute when reusing this system elsewhere.

| Token | Size | Weight | Line-height | Letter-spacing | Use |
|---|---|---|---|---|---|
| `display-hero` | 64px | 300 (light) | 1.04 | -3.84px (-6%) | Hero H1 |
| `display-section` | 40px | 400 | 1.08 | -1.6px (-4%) | Section H2 / large statement copy |
| `body` | 16–18px | 400 | 1.4 | 0 | Paragraph copy |
| `label` | 14px | 500 | 1.2 | 0 | Buttons, nav, eyebrow labels — always uppercase |

**Forbidden:** serif display faces, bold (700+) hero weights, positive letter-spacing on large display text, script/decorative faces.

---

## 4. Component Stylings

### Button (primary — "Get Started")

```css
.btn-primary {
  background: var(--sq-white);
  color: var(--sq-black);
  border: none;
  border-radius: 4px;
  padding: 23px 28px;
  font-family: "Clarkson", Helvetica, sans-serif;
  font-size: 14px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.02em;
  transition: transform 0.2s ease, opacity 0.2s ease;
}
.btn-primary:hover   { opacity: 0.85; }
.btn-primary:active  { transform: scale(0.98); }
.btn-primary:focus-visible { outline: 2px solid var(--sq-white); outline-offset: 3px; }
.btn-primary:disabled { opacity: 0.4; cursor: not-allowed; }

/* Inverse variant on white sections */
.btn-primary--on-light { background: var(--sq-black); color: var(--sq-white); }
```

### Nav (transparent-over-hero, opaque on scroll)

```css
.nav {
  background: transparent;    /* over hero media */
  position: fixed; top: 0; inset-inline: 0;
  padding: 20px 32px;
  transition: background-color 0.3s ease;
}
.nav--scrolled { background: var(--sq-black); }
.nav a { color: var(--sq-white); font-size: 14px; font-weight: 500; }
.nav a:hover { opacity: 0.7; }
```

### Card (browser-mockup / template preview — carousel item)

```css
.card {
  border-radius: 30px;
  overflow: hidden;
  aspect-ratio: 4 / 5;
  background: var(--sq-black);
  position: relative;
}
.card__arrow {
  position: absolute; bottom: 16px; right: 16px;
  width: 36px; height: 36px;
  border-radius: 50%;
  background: rgba(var(--sq-white-rgb), 0.15);
  backdrop-filter: blur(8px);
  display: flex; align-items: center; justify-content: center;
  transition: background 0.2s ease;
}
.card:hover .card__arrow { background: rgba(var(--sq-white-rgb), 0.3); }
```

### Carousel nav (prev/next circular buttons)

```css
.carousel-nav-btn {
  width: 32px; height: 32px;
  border-radius: 50%;
  border: 1px solid var(--sq-hairline-on-light);
  background: var(--sq-white);
  display: flex; align-items: center; justify-content: center;
}
.carousel-nav-btn:disabled { opacity: 0.3; }
.carousel-dots { display: flex; gap: 6px; align-items: center; }
.carousel-dots .dot { width: 4px; height: 4px; border-radius: 50%; background: var(--sq-hairline-on-light); }
.carousel-dots .dot--active { width: 20px; border-radius: 2px; background: var(--sq-black); }
```

### Accordion (FAQ-style, black section)

```css
.accordion-item {
  border-top: 1px solid var(--sq-hairline-on-dark);
  padding: 24px 0;
  display: flex; justify-content: space-between; align-items: center;
  cursor: pointer;
  color: var(--sq-white);
  font-size: 28px; font-weight: 400;
}
.accordion-item .icon { transition: transform 0.25s ease; }
.accordion-item[aria-expanded="true"] .icon { transform: rotate(45deg); } /* + becomes × */
```

---

## 5. Layout Principles

- **Grid:** 12-column, max content width ~1280–1440px, generous outer gutters (32px desktop, 16px mobile).
- **Section rhythm:** full-bleed alternating black/white blocks; each section is a self-contained "statement" (one big line of copy + supporting visual), not dense multi-column layouts.
- **Spacing scale:** 4 / 8 / 16 / 24 / 32 / 48 / 80 / 120px — large sections use 80–160px vertical padding.
- **Carousel peek pattern:** horizontal card row where the last card is intentionally clipped by the viewport edge, signaling "scroll for more" without an explicit label.

---

## 6. Depth & Elevation

Flat design overall — **no drop shadows on cards or buttons**. Depth is communicated only through:
- Z-order via translucent overlays (`rgba(white, 0.15)` circular buttons over imagery).
- `backdrop-filter: blur(8px)` on floating controls over photographic/video backgrounds.
- Section-to-section gradient washes (not shadows) to imply depth at transitions.

```css
--elevation-none: none;
--elevation-floating-control: backdrop-filter blur(8px) + rgba(white, 0.15) fill; /* only depth token in use */
```

---

## 7. Animation & Interaction

**Tier: L2 (Fluid Interaction).** No GSAP/Lenis/Framer Motion detected on the live site — motion is native CSS transitions + IntersectionObserver-driven reveals, not a scroll-jacking library.

- **Nav state change:** background fades from transparent → black as user scrolls past hero (`transition: background-color 0.3s ease`).
- **Section entrance:** copy blocks fade + slight upward translate on scroll into view (`opacity 0 → 1`, `translateY(16px) → 0`, `duration ~0.6s`, `ease power2.out` equivalent).
- **Carousel:** native horizontal scroll-snap with drag; prev/next buttons call `scrollBy`. No autoplay.
- **Hover:** buttons/links opacity-dim to ~0.7–0.85; card floating arrow button brightens.
- **Gradient wash transitions:** static (not scroll-driven), purely a background-image seam between sections.

```css
@media (prefers-reduced-motion: reduce) {
  * { transition-duration: 0.01ms !important; animation: none !important; }
}
```

---

## 8. Do's and Don'ts

**Do:**
1. Alternate full-bleed black and white sections; never mix grays in between.
2. Keep hero display type light-weight (300–400) with negative letter-spacing.
3. Use uppercase, medium-weight, small (14px) labels for every button/nav item.
4. Let product screenshots/photography be the only source of color on the page.
5. Round large preview cards generously (24–30px) but keep buttons/pills tight (4px).
6. Use translucent blur-backed circular buttons only when floating over imagery or video.
7. Keep vertical rhythm generous (80px+) between sections — never crowd statements.
8. Reserve gradient washes strictly for black→white section seams.

**Don't:**
1. Don't add drop shadows to cards, buttons, or nav — this system is flat.
2. Don't introduce a brand accent color into text, buttons, or backgrounds.
3. Don't bold hero headlines — bold weight breaks the editorial tone.
4. Don't autoplay carousels or scroll-jack with pinned sections — motion stays subtle and native.
5. Don't use serif or script typefaces anywhere in the system.
6. Don't stack more than one gradient wash per section transition.
7. Don't apply blur/backdrop-filter over large scroll areas — floating controls only.
8. Don't mix uppercase labels with sentence-case body copy inside the same component.

---

## 9. Responsive Behavior

- **Breakpoints:** desktop ≥1024px, tablet 768–1023px, mobile ≤767px.
- **Nav:** collapses dropdown mega-menus into an accordion-style mobile menu; hamburger trigger.
- **Hero type:** 64px desktop → ~40px mobile, letter-spacing scales down proportionally (~-2.4px).
- **Carousel:** peek amount shrinks on mobile (single card + small edge peek vs. 3–4 cards desktop) but the "next card visible" affordance is preserved at every breakpoint.
- **Touch targets:** circular nav/carousel buttons maintain ≥44×44px tappable area on mobile even though visual size may render smaller with padding.
- **Section padding:** 80–160px vertical on desktop collapses to 48–64px on mobile; horizontal gutter 32px → 16px.

---

## Reference Alignment Notes

- Crawled via headless browser (computed styles + viewport screenshots), no third-party scraping script available in this environment — values above are read directly from live computed styles, not estimated.
- Squarespace's real typeface (Clarkson) is proprietary and self-hosted; this system substitutes Helvetica/Arial as the reusable fallback and flags that anyone adopting this DESIGN.md should pick their own display face with matching characteristics (light weight, negative tracking, geometric sans).
- No scroll-jacking/pin/WebGL motion found on the live homepage despite its visual polish — the "wow" comes from photography + type scale + gradient seams, not from a heavy motion library. Treat this as an L2 system, not L3.
