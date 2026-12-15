# GSAP "wow" pass for the portfolio homepage

## Context

User: the site lacks what makes a GSAP portfolio feel award-grade; the Journey line-draw looks bad; wants more visual punch. Chosen scope (user answered): full effect pack, pinned horizontal Work gallery, Journey S-curve generated from real badge positions with a riding dot, keep + animate the hero 3D logo, keep all existing copy (only add the few new strings listed below).

Live audit of `http://localhost:3000` at 1440x900 (dev server already running, pid on :3000, do not restart it):
- Hero is static until scroll; a 250% pin wastes ~1 screen before the headline swap starts.
- Work is a Splide carousel with no motion. Work (white) sits directly on Journey (white), breaking the DESIGN.md black/white alternation.
- Journey pins for ~7.6 screens; the lavender line is a fixed 25px random squiggle (`JourneyBlock.tsx` path `d="M 662 1 C 654 120 …"`, `preserveAspectRatio="none"`) that crosses the text, never touches the 01–05 badges, and ends with a black circle wipe that leaves ~1 full screen of empty black before About.
- About shows a "PHOTO · 3:4" placeholder although the user's own portrait exists at `public/assets/hero-image.png` (2416x2300 cut-out).
- Footer social links are invisible (SocialLink uses `text-inherit`, footer inherits near-black body text on black). Footer link `#techstacks` points to nothing.

Locked system: `DESIGN.md` (black/white sections, lavender `#A594C4` as sole accent, mono uppercase labels, flat, no shadows, 30px card radius, 4px buttons). It overrides the generic skill rules (taste-skill "no violet", hallmark "no tracked caps labels"); follow DESIGN.md. Code rules: `.omp/rules/code-standards.md` (lucide icons only, no `any`, no `console.log`, avoid inline `style` except CSS vars), `.omp/rules/react-layering.md` (contents layer owns `Data`; sections get typed props).

GSAP 3.15.0 is installed with every former Club plugin (`SplitText`, `DrawSVGPlugin`, `MotionPathPlugin`, `ScrambleTextPlugin`, `CustomEase`, `Flip`). No new dependencies. Existing motion pattern: `"use client"` + `useEffect` + `gsap.context(…, scopeRef)` + `ctx.revert()`; keep it, and use `gsap.matchMedia(scope)` where a section needs breakpoint/reduced-motion branches (`mm.revert()` on cleanup).

## Approach

Steps 1–2 first (shared infra). Steps 3–12 each touch their own files and are independent of each other after step 2 (they can be done in parallel); step 5 and step 6 both edit `src/components/contents/homepage/index.tsx`, so one owner does both edits there.

### 1. Shared motion module + global CSS + type export

- New `src/lib/motion.ts` (no equivalent exists):
  ```ts
  import gsap from "gsap";
  import { ScrollTrigger } from "gsap/ScrollTrigger";
  import { SplitText } from "gsap/SplitText";
  import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
  import { MotionPathPlugin } from "gsap/MotionPathPlugin";
  import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
  if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, MotionPathPlugin, ScrambleTextPlugin);
  export { gsap, ScrollTrigger, SplitText };
  export const LOADER_DONE_EVENT = "loader:done";
  export function prefersReducedMotion(): boolean  // matchMedia("(prefers-reduced-motion: reduce)").matches
  export function onLoaderDone(cb: () => void): () => void
    // if document.documentElement.dataset.loaded === "true": cb(), return noop
    // else window.addEventListener(LOADER_DONE_EVENT, cb, { once: true }); return remover
  export function revealHeading(target: HTMLElement, opts: { start?: string; delay?: number } = {}): SplitText
    // SplitText.create(target, { type: "lines,chars", mask: "lines", autoSplit: true,
    //   onSplit: (self) => gsap.from(self.chars, { yPercent: 110, duration: 1, ease: "expo.out", stagger: 0.025,
    //     delay: opts.delay ?? 0, scrollTrigger: { trigger: target, start: opts.start ?? "top 85%", once: true } }) })
  ```
  Every file touched below imports `gsap`/`ScrollTrigger`/`SplitText` from `@/lib/motion` instead of `gsap` + `gsap/ScrollTrigger` + its own `registerPlugin` call (remove those lines in each file you touch). Call `revealHeading` inside a `gsap.context`/`matchMedia` callback so `revert()` cleans the split.
- `src/app/globals.css`:
  - Add in `@layer components`:
    ```css
    .link-draw { position: relative; }
    .link-draw::after { content: ""; position: absolute; left: 0; bottom: -2px; height: 1px; width: 100%;
      background: currentColor; transform: scaleX(0); transform-origin: right;
      transition: transform 0.45s cubic-bezier(0.16, 1, 0.3, 1); }
    .link-draw:hover::after, .link-draw:focus-visible::after { transform: scaleX(1); transform-origin: left; }
    ```
  - Add in `@layer base`: `:focus-visible { outline: 2px solid hsl(var(--ring)); outline-offset: 3px; }`
  - Add (unlayered, end of file) the DESIGN.md §9 rule: `@media (prefers-reduced-motion: reduce) { *, *::before, *::after { transition-duration: 0.01ms !important; animation: none !important; scroll-behavior: auto !important; } }`
- `src/app/data.tsx`: change `type Techstack = {` to `export type Techstack = {` (needed by step 6).

### 2. Preloader with counter + curtain, Lenis gated on it

- Rewrite `src/components/layout/Loader.tsx` (keep default export, keep mount spot in `src/app/layout.tsx`):
  - Markup (root `ref`, `data-loader`, `aria-hidden`, `fixed inset-0 z-[200] bg-pure-black text-bone-white`):
    - top-left `[TOTALLYNOTISLA]` mono caption (same classes as TopBar logo) at `left/top` matching TopBar padding;
    - bottom-left counter inside `<span className="ld-mask block overflow-hidden">` → `<span ref={countRef} className="block font-display text-[clamp(5rem,16vw,14rem)] leading-[0.8] tracking-[-0.06em] tabular-nums">000</span>`;
    - bottom-right `<span className="ld-mask block overflow-hidden"><span className="block font-mono text-caption uppercase tracking-[0.086em] text-bone-white/60">Loading…</span></span>`;
    - progress bar: `absolute inset-x-0 bottom-0 h-px bg-bone-white/15` with child `ref={barRef}` `h-full origin-left scale-x-0 bg-bone-white`.
  - Behaviour in one `useEffect` inside `gsap.context(…, rootRef)`:
    - `document.body.style.overflow = "hidden"`.
    - `const counter = { v: 0 }`; `render()` writes `String(Math.round(counter.v)).padStart(3, "0")` to `countRef` and `gsap.set(barRef, { scaleX: counter.v / 100 })`.
    - Not reduced: `fill = gsap.to(counter, { v: 90, duration: 1.6, ease: "power2.inOut", onUpdate: render })`.
    - `loaded` promise resolves on `window` `load` (or immediately if `document.readyState === "complete"`) or after a 3000 ms fallback (same fallback as today). Wait for `loaded` AND fill completion (reduced: only `loaded`). Guard with a `cancelled` flag set in cleanup.
    - Exit timeline: (not reduced) `to(counter, { v: 100, duration: 0.4, ease: "power2.out", onUpdate: render })` → `to(".ld-mask > *", { yPercent: -110, duration: 0.6, ease: "expo.in", stagger: 0.05 })` → `add(() => { document.documentElement.dataset.loaded = "true"; window.dispatchEvent(new Event(LOADER_DONE_EVENT)); })` → `to(rootRef.current, { yPercent: -100, duration: 1, ease: "expo.inOut" })`. Reduced: dispatch then `autoAlpha: 0, duration: 0.3`. `onComplete`: `document.body.style.overflow = ""`, `setDone(true)`.
    - When `done`, return `null` (unmount the overlay).
  - Add `<noscript><style>{"[data-loader]{display:none}"}</style></noscript>` inside the component output so the no-JS page is not covered.
- `src/components/layout/SmoothScroll.tsx`: after creating Lenis, `if (document.documentElement.dataset.loaded !== "true") lenis.stop();` and `const offLoader = onLoaderDone(() => lenis.start());`; call `offLoader()` in cleanup.

### 3. Custom cursor + magnetic buttons

- New `src/components/layout/Cursor.tsx` (`"use client"`, default export), mounted in `src/app/layout.tsx` right after `<Reveal />`.
  - Markup: root `aria-hidden className="pointer-events-none fixed left-0 top-0 z-[150] hidden mix-blend-difference"`; child circle `ref` `size-20 -ml-10 -mt-10 rounded-full bg-bone-white flex items-center justify-center` (80px, centred on the pointer by negative margins so GSAP owns `transform`); inside it a label `<span ref={labelRef} className="font-mono text-caption font-semibold uppercase tracking-[0.086em] text-pure-black opacity-0">View</span>`.
  - Enabled only when `matchMedia("(pointer: fine)").matches && !prefersReducedMotion()`; then set root `display: block` via `gsap.set`. Otherwise render nothing interactive (root stays `hidden`) and attach no listeners.
  - Motion: `gsap.set(circle, { scale: 0.15 })`; `xTo = gsap.quickTo(root, "x", { duration: 0.35, ease: "power3" })`, same for `y`; `window` `pointermove` → `xTo(e.clientX)`, `yTo(e.clientY)`. `document.documentElement` `pointerleave` → `autoAlpha: 0`; `pointerenter` → `autoAlpha: 1`.
  - States via one delegated `document` `pointerover` handler: `const t = (e.target as Element).closest("[data-cursor], a, button")`. `[data-cursor="view"]` → circle `scale: 1`, label `autoAlpha: 1` (label text "View"); other `a`/`button` → `scale: 0.4`, label hidden; none → `scale: 0.15`. Tweens `duration: 0.4, ease: "power3.out", overwrite: "auto"`.
  - Magnetic: in the same `pointermove` handler, `const m = (e.target as Element).closest<HTMLElement>("[data-magnetic]")`. While over `m`: `dx = e.clientX - (rect.left + rect.width / 2)`, same for `dy`; `gsap.to(m, { x: dx * 0.3, y: dy * 0.3, duration: 0.4, ease: "power3.out", overwrite: "auto" })`. When the pointer leaves the last magnetic element (track it in a variable), `gsap.to(prev, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, 0.4)" })`.
  - Cleanup removes every listener and reverts the context.
- Add `data-magnetic` to: TopBar "BOOK A CALL" link, `FloatingCTA` link, FinalCTA "Get in Touch" + "View All Work", Contact email pill + "Book a Call", FeaturedWork header "All Work" link, Work end card arrow (step 5). Any of these with a CSS `transition` that covers `transform` must be narrowed: TopBar CTA `transition` → `transition-opacity`; TopBar menu button `transition` → `transition-opacity`.

### 4. Hero intro + 3D logo motion

- `src/components/three/Logo3D.tsx`:
  - New optional prop `progressRef?: React.MutableRefObject<number>` (only caller: `HeroBlock.tsx`).
  - Wrap the mesh in a `THREE.Group` (`group.add(mesh)`, `scene.add(group)`); the existing bob stays on `logo.position.y`.
  - `const state = { introY: -Math.PI * 2, scale: 0.001, tiltX: 0, tiltY: 0 }`. In `animate()`: `group.rotation.x = state.tiltX; group.rotation.y = state.introY + state.tiltY + (progressRef?.current ?? 0) * Math.PI * 1.25; group.scale.setScalar(state.scale);`
  - After the mesh is created: `offLoader = onLoaderDone(() => gsap.to(state, { introY: 0, scale: 1, duration: 1.8, ease: "expo.out" }))`.
  - Pointer tilt (only `(pointer: fine)` and not reduced): `tiltXTo = gsap.quickTo(state, "tiltX", { duration: 1, ease: "power3" })`, same for `tiltY`; `window` `pointermove` → `tiltXTo((e.clientY / innerHeight - 0.5) * 0.5)`, `tiltYTo((e.clientX / innerWidth - 0.5) * 0.6)`.
  - Reduced motion: `state.introY = 0`, `state.scale = 1` up front, no tilt listener, `controls.autoRotate = false`, bob amplitude `0`.
  - Cleanup: `gsap.killTweensOf(state)`, `offLoader()`, remove pointer listener (plus the existing disposals).
- `src/components/contents/homepage/HeroBlock.tsx`:
  - Wrap `<Logo3D />` as `<div className="hero-logo absolute inset-0 z-[20]"><Logo3D className="absolute inset-0" progressRef={logoProgress} /></div>` with `const logoProgress = useRef(0)`.
  - Give the dot-grid div class `hero-grid`, the tag wrapper class `hero-tags` and each `BracketTag` class `hero-tag` (BracketTag already merges `className`), the scroll indicator wrapper class `hero-scroll`; remove `data-reveal` / `data-reveal-delay` from the hero (the intro below replaces it).
  - Replace the effect with `gsap.matchMedia(sectionRef.current)`, conditions `{ reduce: "(prefers-reduced-motion: reduce)" }`:
    - Not reduced — scroll timeline, same tweens as today but positions shifted −0.6 and shorter pin: g0 out at `0.35`, g1 in `0.75`, g1 out `1.55`, g2 in `1.95`, g2 out `2.55`, `contentRef` out `2.9`; add `.to(".hero-logo", { scale: 0.6, autoAlpha: 0, duration: 0.5, ease: "power2.in" }, 2.9)`; ScrollTrigger `end: "+=200%"` (was 250%) and `onUpdate: (self) => { logoProgress.current = self.progress; }`.
    - Not reduced — intro: `offLoader = onLoaderDone(() => ctx.add(() => { … }))` where the intro timeline (`defaults: { ease: "expo.out" }`) does `from(".hero-grid", { autoAlpha: 0, duration: 1.2 }, 0)`, `from(line(g0), { yPercent: 110, duration: 1.2, stagger: 0.08 }, 0.1)`, then for each `.hero-tag` (index `i`): `from(el, { autoAlpha: 0, duration: 0.01 }, 0.45 + i * 0.08)` and `to(el, { duration: 0.8, scrambleText: { text: el.textContent ?? "", chars: "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789", speed: 0.6 } }, 0.45 + i * 0.08)`, and `from(".hero-scroll", { autoAlpha: 0, y: 12, duration: 0.8 }, 1)`. (`ctx` is the matchMedia callback's context argument.)
    - Reduced: no pin, no intro; `gsap.set([line(g1), line(g2)], { autoAlpha: 0 })` so only the h1 group shows.
    - Return a cleanup from the matchMedia callback that calls `offLoader()`.

### 5. Work: pinned horizontal gallery (replaces the Splide carousel)

- `src/components/contents/homepage/index.tsx` (contents layer owns data): `import { Data } from "@/app/data"`; compute at module scope `const featured = Data.filter((p) => p.featured)` and `const totalProjects = Data.length`; render `<FeaturedWorkBlock projects={featured} totalProjects={totalProjects} />`. Remove `Data` import and the `featured` const from `FeaturedWorkBlock.tsx`.
- Rewrite `src/components/contents/homepage/FeaturedWorkBlock.tsx` with props `{ projects: ProjectType[]; totalProjects: number }` (`import type { ProjectType } from "@/app/data"`). Drop Splide imports, `splideInstance`, `activeIndex`, prev/next buttons, progress dashes and the mobile "Show more" button. `src/components/master/Slider.tsx` stays (still used by `Lightbox.tsx`).
- Markup:
  - `<section id="work" className="overflow-hidden bg-bone-white">` → `<div ref={pinRef} className="fw-pin flex flex-col py-12 motion-safe:lg:h-screen motion-safe:lg:justify-center motion-safe:lg:py-0 motion-safe:lg:pt-28">`.
  - Header row (inside `.container px-1 md:px-[10px] mb-12 flex items-end justify-between gap-4`): left = `<SectionHeading className="fw-heading">Featured Work</SectionHeading>` + `<BracketTag>Selected Projects</BracketTag>`; right (`hidden lg:flex items-center gap-6`) = counter `font-mono text-caption uppercase tracking-[0.086em] tabular-nums text-obsidian/45` showing `<span ref={counterRef}>01</span> / {pad(projects.length)}` + the existing "All Work" link (keep its classes, add `data-magnetic`).
  - Track: `<div ref={wrapRef} className="container px-1 md:px-[10px]"><div ref={trackRef} className="fw-track flex flex-col gap-6 motion-safe:lg:w-max motion-safe:lg:flex-row motion-safe:lg:items-stretch">`.
  - One panel per project: `<article className="fw-panel group relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-image bg-fog motion-safe:lg:aspect-[16/10] motion-safe:lg:w-[min(64vw,880px)]">` → `<Link href={`/projects/${p.detailHref}`} data-cursor="view" className="absolute inset-0 block">` →
    - `<div className="fw-media absolute inset-y-0 -inset-x-[10%]"><Image src={p.thumbnail} alt={p.name} fill sizes="(min-width: 1024px) 64vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" /></div>`
    - gradient `absolute inset-0 bg-gradient-to-t from-pure-black/75 via-pure-black/15 to-transparent`
    - top-left index `font-mono text-caption … text-bone-white/70` (`01`…), top-right `<BracketTag className="text-bone-white">{p.status}</BracketTag>`
    - bottom block (left-6 right-6 bottom-6): name `font-display text-[clamp(1.75rem,3vw,3rem)] leading-[0.95] tracking-[-0.04em] text-bone-white` + year (mono caption) on one baseline row, description `font-sans text-body text-bone-white/80 line-clamp-2 max-w-prose`, first 3 tech pills (existing pill classes but `px-3` instead of `px-12`).
  - End card (last item): `<article className="fw-panel relative flex aspect-[4/3] w-full shrink-0 flex-col justify-between rounded-image bg-pure-black p-8 text-bone-white motion-safe:lg:aspect-auto motion-safe:lg:w-[min(32vw,440px)]">` with `<BracketTag className="text-bone-white/50">Archive</BracketTag>`, a `font-display text-[clamp(2.5rem,4vw,4rem)] leading-[0.9] tracking-[-0.05em]` line `All projects`, and a `Link href="/projects" data-magnetic` styled as the DESIGN.md primary button reading `See all {totalProjects} projects <ArrowUpRight size={14} />`.
- Motion via `gsap.matchMedia(sectionRef.current)`:
  - Always (not reduced): `revealHeading(".fw-heading" element)`.
  - `"(min-width: 1024px) and (prefers-reduced-motion: no-preference)"`:
    - `distance = () => { const cs = getComputedStyle(wrap); return Math.max(0, track.scrollWidth - (wrap.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight))); }`
    - `const skewTo = gsap.quickTo(panels, "skewX", { duration: 0.5, ease: "power3" })`.
    - `const scroll = gsap.to(track, { x: () => -distance(), ease: "none", scrollTrigger: { trigger: pinRef.current, start: "top top", end: () => `+=${distance()}`, pin: true, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true, onUpdate: (self) => { counter text = pad(clamp(1, n, Math.round(self.progress * (n - 1)) + 1)); skewTo(gsap.utils.clamp(-6, 6, self.getVelocity() / -300)); }, onScrubComplete: () => skewTo(0) } })` where `n = projects.length`.
    - Panel 0: `fromTo(panel, { clipPath: "inset(10% 10% 10% 10% round 30px)" }, { clipPath: "inset(0% 0% 0% 0% round 30px)", ease: "none", scrollTrigger: { trigger: sectionRef.current, start: "top 75%", end: "top top", scrub: true } })`. Panels 1..end (incl. end card): same tween with `scrollTrigger: { trigger: panel, containerAnimation: scroll, start: "left right", end: "left 45%", scrub: true }`.
    - Each `.fw-media`: `fromTo(media, { xPercent: 6 }, { xPercent: -6, ease: "none", scrollTrigger: { trigger: panel, containerAnimation: scroll, start: "left right", end: "right left", scrub: true } })`.
  - `"(max-width: 1023px) and (prefers-reduced-motion: no-preference)"`: each panel `fromTo(panel, { clipPath: "inset(12% 6% 12% 6% round 30px)" }, { clipPath: "inset(0% 0% 0% 0% round 30px)", duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: panel, start: "top 85%", once: true } })`.
  - Reduced: nothing (stacked, static).

### 6. Tech-stack velocity marquee (new black band between Work and Journey)

- `src/components/contents/homepage/index.tsx`: compute `const tools = Array.from(new Map(Data.flatMap((p) => p.Techstacks).map((t) => [t.name, t])).values());` and render `<MarqueeBlock items={tools} />` between `<FeaturedWorkBlock …/>` and `<JourneyBlock />`. This restores the black/white alternation and gives the footer's `#techstacks` link a target.
- New `src/components/contents/homepage/MarqueeBlock.tsx` (`"use client"`, props `{ items: Techstack[] }` from `@/app/data`):
  - `<section id="techstacks" aria-labelledby="techstacks-heading" className="overflow-hidden bg-pure-black py-20 text-bone-white">`, `<h2 id="techstacks-heading" className="sr-only">Tech stack</h2>`.
  - Two rows (`.mq-row flex w-max`), each containing the item list twice (`<ul>` copies; second copy `aria-hidden`). Row 2 is wholly `aria-hidden`, uses reversed item order and outlined text `text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.45)]`. Item: `<li className="flex items-center gap-4 pr-12 font-display text-[clamp(2.5rem,6vw,5.5rem)] uppercase leading-none tracking-[-0.04em]">` + `cloneElement(t.icon, { color: row === 0 ? "currentColor" : "rgba(255,255,255,0.45)", className: "size-[0.7em] shrink-0" })` + name. Rows separated by `mt-4`.
  - Motion (not reduced): row `i` loop `gsap.fromTo(row, { xPercent: dir === 1 ? 0 : -50 }, { xPercent: dir === 1 ? -50 : 0, duration: 40, ease: "none", repeat: -1 })` with `dir = i === 0 ? 1 : -1`. `ScrollTrigger.create({ trigger: section, start: "top bottom", end: "bottom top", onUpdate: (self) => { lastDir = self.direction; const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 400, 4); loops.forEach((l) => gsap.to(l, { timeScale: self.direction * boost, duration: 0.2, overwrite: true })); } })`; `const settle = () => loops.forEach((l) => gsap.to(l, { timeScale: lastDir, duration: 0.8, overwrite: true }))`, registered with `ScrollTrigger.addEventListener("scrollEnd", settle)` and removed in cleanup. Reduced: no loop.

### 7. Journey rebuild (the line-draw fix)

All in `src/components/contents/homepage/JourneyBlock.tsx`. Keep `JOURNEY`, `TYPE_LABEL`, top bar (with the `focusIndex` counter) and intro block; delete the hard-coded squiggle path, `circleRef`, `textContainerRef`, the circle wipe, the text fade, and all `height`/`padding` tweens.

- Markup of the pinned area:
  ```
  <div ref={panelRef} className="jb-panel relative lg:h-screen">
    <svg ref={svgRef} aria-hidden className="pointer-events-none absolute inset-0 hidden h-full w-full overflow-visible lg:block">  // no viewBox: 1 unit = 1 CSS px
      <path ref={trackRef} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" className="text-obsidian/10" />
      <path ref={spineRef} fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" className="text-lavender" />
      <g ref={dotRef}>
        <circle className="jb-dot-halo text-lavender/30" r={14} fill="currentColor" />
        <circle r={6} className="text-lavender" fill="currentColor" />
      </g>
    </svg>
    <ol aria-label="Career journey" className="container relative z-10 flex flex-col px-1 py-10 md:px-[10px] lg:h-full lg:justify-center lg:pb-12 lg:pt-24">
      rows…
    </ol>
  </div>
  ```
  Row (`<li className="jb-row grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 py-6 lg:flex-1 lg:grid-cols-[minmax(0,1fr)_6rem_minmax(0,1fr)] lg:items-center lg:gap-x-0 lg:py-0">`, `aria-current` as today):
  - badge cell `jb-badge-cell relative col-start-1 row-span-2 row-start-1 flex justify-center self-stretch lg:col-start-2 lg:row-span-1 lg:items-center lg:self-auto` containing mobile rail `<span aria-hidden className="jb-rail absolute inset-y-0 left-[calc(50%-0.5px)] w-px bg-obsidian/10 lg:hidden" />`, fill `<span aria-hidden className="jb-rail-fill absolute inset-y-0 left-[calc(50%-0.5px)] w-px origin-top scale-y-0 bg-lavender lg:hidden" />`, and the badge `jb-badge relative z-10 flex size-7 items-center justify-center rounded-full border font-mono text-[11px] font-semibold tabular-nums` with `01`…`05`.
  - left `jb-left col-start-2 row-start-1 lg:col-start-1 lg:pr-10 lg:text-right`: `h3.jb-role` (existing classes) + `p.jb-org` (existing).
  - right `jb-right col-start-2 row-start-2 mt-3 lg:col-start-3 lg:row-start-1 lg:mt-0 lg:pl-10`: `span.jb-tag` + `p.jb-desc` (existing classes).
  - No row borders.
  - After the panel (outside the pinned element): the existing "Still building" bar.
- Path builder (module-level function):
  ```ts
  function buildSpine(panel: HTMLElement, badges: HTMLElement[], track: SVGPathElement, spine: SVGPathElement): number[]
  ```
  1. `pr = panel.getBoundingClientRect()`; `pts = badges.map(b => centre of b.getBoundingClientRect() minus pr.left/pr.top)`.
  2. `all = [{ x: pts[0].x, y: 0 }, ...pts, { x: pts.at(-1).x, y: pr.height }]`, `A = 96`.
  3. Segment `i` (from `all[i]` to `all[i+1]`, `dy = b.y - a.y`, `dir = i % 2 === 0 ? 1 : -1`): `` ` C ${a.x + dir * A} ${a.y + dy * 0.25} ${b.x + dir * A} ${b.y - dy * 0.25} ${b.x} ${b.y}` ``. Alternating `dir` with equal control offsets makes the tangent continuous through every badge (an S-weave), and the max sideways excursion is `0.75 * A = 72px`, inside the 48px half-cell + 40px column padding, so the line never runs under text.
  4. Stops: for `i = 0..badges.length-1`, set `spine` `d` to `M…` + segments `0..i`, read `getTotalLength()`; then set the full `d` on both paths; `total = spine.getTotalLength()`; return `stopLens.map(l => l / total)` (badge `i` is the end of segment `i`).
- Motion via `gsap.matchMedia(sectionRef.current)`:
  - Not reduced: intro `.jb-intro > *` fade-up (unchanged) + `revealHeading(h2)`.
  - `"(min-width: 1024px) and (prefers-reduced-motion: no-preference)"`:
    - `let stops = buildSpine(...)`; `const rebuild = () => { stops = buildSpine(...); }`; `ScrollTrigger.addEventListener("refreshInit", rebuild)`; remove it in the callback's cleanup.
    - `initRowState` for all rows: row 0 `active`, rest `future`.
    - `gsap.to(".jb-dot-halo", { scale: 1.8, autoAlpha: 0, duration: 1.4, repeat: -1, ease: "power2.out", transformOrigin: "50% 50%" })`.
    - Timeline: `gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: panelRef.current, start: "top top", end: () => `+=${N * 70}%`, pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true, onUpdate(self) { let idx = 0; stops.forEach((s, i) => { if (self.progress >= s - 0.002) idx = i; }); if (idx === focusRef.current) return; focusRef.current = idx; rows.forEach((row, i) => setRowState(row, i < idx ? "past" : i === idx ? "active" : "future", true)); setFocusIndex(idx); } } })`, then `.fromTo(spine, { drawSVG: "0%" }, { drawSVG: "100%", duration: 1 }, 0)` and `.to(dotRef.current, { duration: 1, motionPath: { path: spine, align: spine, alignOrigin: [0.5, 0.5] } }, 0)`.
    - Pin length drops from `(N + 2) * 100%` (7 screens) to `N * 70%` (3.5 screens); no wipe, so no empty screen.
  - `"(max-width: 1023px) and (prefers-reduced-motion: no-preference)"`: rows all start `future` (but `toggleDesc = false`, so text stays visible); per row `fromTo(fill, { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: row, start: "top 65%", end: "bottom 65%", scrub: true } })` and `ScrollTrigger.create({ trigger: row, start: "top 65%", onEnter: () => setRowState(row, "active", false), onLeaveBack: () => setRowState(row, "future", false) })`.
  - Reduced (any width): all rows `active` with descs visible; desktop: `buildSpine` once + `refreshInit` rebuild, `gsap.set(spine, { drawSVG: "100%" })`, dot hidden (`autoAlpha: 0`); mobile: fills `scaleY: 1`.
- Row states, rewrite `setRowState(row, state, toggleDesc: boolean)` and `initRowState` (no height/padding):
  - Colors: add `C.pastRole: "rgba(8,7,7,0.55)"`. Role: active `C.full`, past `C.pastRole`, future `C.dim`. Org: active `C.meta`, else `C.dim`. Badge: active `{ backgroundColor: C.activeBadgeBg, color: C.activeBadgeColor, borderColor: C.activeBadgeBg }`, past `{ backgroundColor: C.dimBadgeBg, color: C.full, borderColor: C.activeBadgeBg }` (lavender ring = visited), future `{ backgroundColor: C.dimBadgeBg, color: C.dimBadgeColor, borderColor: C.dimBadgeBorder }`. Tweens `duration: 0.5, ease: "power3.out"`.
  - On becoming active: `gsap.fromTo(badge, { scale: 1.35 }, { scale: 1, duration: 0.6, ease: "back.out(3)" })`.
  - If `toggleDesc`: `.jb-right` → active `{ autoAlpha: 1, y: 0 }`, else `{ autoAlpha: 0, y: 12 }`.

### 8. About: clip-path entrance, real portrait, word highlight, count-up

`src/components/contents/homepage/AboutBlock.tsx`:
- Section entrance (not reduced): `fromTo(sectionRef.current, { clipPath: "inset(6% 4% 0% 4% round 30px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: sectionRef.current, start: "top bottom", end: "top 25%", scrub: true } })` — black card grows out of the white Journey.
- Photo: replace the placeholder inner block (the "Photo · 3:4" div and its comments) with `<Image src="/assets/hero-image.png" alt="Komang Adi Wirawan holding a certificate" fill sizes="(min-width: 768px) 40vw, 100vw" className="ab-photo-img object-cover object-[50%_30%] grayscale transition-[filter] duration-700 group-hover:grayscale-0" />`; add `group` to `.ab-photo`; keep gradient + location badge. Reveal: `.ab-photo` `fromTo({ clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, ease: "expo.inOut", scrollTrigger: { trigger: ".ab-photo", start: "top 80%", once: true } })` plus `.ab-photo-img` `from({ scale: 1.25, duration: 1.6, ease: "expo.out" })` on the same trigger. Delete the old `.ab-photo` tween.
- Heading: `revealHeading` on `.ab-heading` (replaces its tween).
- Bio: wrap both `<p>` in `<div className="ab-bio …">`; `SplitText.create(".ab-body", { type: "words" })` then `fromTo(split.words, { opacity: 0.15 }, { opacity: 1, stagger: 0.05, ease: "none", scrollTrigger: { trigger: ".ab-bio", start: "top 75%", end: "bottom 45%", scrub: true } })`. Delete the old `.ab-body` tween.
- Stats: `STATS` becomes `[{ value: 4, suffix: "+", label: "Years Experience" }, { value: 20, suffix: "+", label: "Projects Shipped" }, { value: 10, suffix: "+", label: "Happy Clients" }]`; render `<span className="ab-stat-num tabular-nums">{s.value}</span>{s.suffix}` (server HTML keeps final numbers). Count-up: `gsap.from(".ab-stat-num", { textContent: 0, duration: 1.6, ease: "power2.out", snap: { textContent: 1 }, stagger: 0.1, scrollTrigger: { trigger: ".ab-stats", start: "top 85%", once: true } })`; keep the existing `.ab-stat` fade.
- Skills: replace each `li`'s `border-b border-white/8` with a child `<span aria-hidden className="ab-line absolute inset-x-0 bottom-0 h-px origin-left bg-white/10" />` (`li` gets `relative`); animate `.ab-line` `from({ scaleX: 0, duration: 1.2, ease: "expo.out", stagger: 0.08 })` on the `.ab-skills` trigger alongside the existing `.ab-skill` slide.
- Reduced motion: skip all of the above (static, visible).

### 9. Contact

`src/components/contents/homepage/ContactBlock.tsx`:
- Remove `divide-y divide-bone-white/15` from `.ct-rows`; each `.ct-row` gets `relative` and a first child `<span aria-hidden className="ct-line pointer-events-none absolute inset-x-0 top-0 h-px origin-left bg-bone-white/15" />` (first row's line included, so the list keeps a top rule).
- Motion (not reduced): `revealHeading` on the `SectionHeading` (add class `ct-heading`, replace its tween); `.ct-line` `from({ scaleX: 0, duration: 1.2, ease: "expo.out", stagger: 0.12 })` and `.ct-row > :not(.ct-line)` `from({ y: 24, autoAlpha: 0, duration: 0.8, ease: "power3.out", stagger: 0.06 })`, both on `{ trigger: ".ct-rows", start: "top 85%", once: true }` (replace the old `.ct-row` tween).
- `data-magnetic` on the email pill and "Book a Call".

### 10. Final CTA

`src/components/contents/homepage/FinalCTABlock.tsx`:
- Keep the word reveal (word-level spans are known to render correctly inside the `bg-clip-text` parent; do not switch this headline to char SplitText).
- Change the headline background classes `bg-cover bg-center` to `bg-[length:140%_auto] bg-[position:30%_20%]` and scrub `to(".cta-headline", { backgroundPosition: "70% 80%", ease: "none", scrollTrigger: { trigger: sectionRef.current, start: "top bottom", end: "bottom top", scrub: true } })`.
- `[Ready to Start]` tag: class `cta-tag`; on `{ trigger: ".cta-headline", start: "top 85%", once: true }` run `scrambleText: { text: el.textContent ?? "", chars: "ABCDEFGHIJKLMNOPQRSTUVWXYZ", speed: 0.6 }`, duration 0.8.
- `data-magnetic` on both buttons. Reduced motion: only static content.

### 11. TopBar

`src/components/layout/TopBar.tsx`:
- Hide on scroll down, show on scroll up: `ScrollTrigger.create({ start: 0, end: "max", onUpdate: (self) => gsap.to(headerRef.current, { yPercent: self.direction === 1 && self.scroll() > 200 && !isOpenRef.current ? -100 : 0, duration: 0.4, ease: "power3.out", overwrite: true }) })` in a `gsap.context`, skipped under reduced motion. `isOpenRef` mirrors `isOpen`.
- Desktop nav links (WORK, ABOUT, REACH OUT) get class `link-draw`. CTA `transition` → `transition-opacity` + `data-magnetic`; menu button `transition` → `transition-opacity`.

### 12. Footer

`src/components/layout/SiteFooter.tsx` (add `"use client"`):
- Fix invisible socials: pass `className="text-bone-white"` to each `SocialLink`. Add `link-draw` to the footer nav `Link`s.
- Giant wordmark after the bottom bar: `<p aria-hidden className="footer-mark mt-12 select-none overflow-hidden whitespace-nowrap font-display text-[9vw] uppercase leading-[0.8] tracking-[-0.04em] text-bone-white">totallynotisla</p>`.
- Motion (not reduced): footer inner wrapper (the existing `flex flex-col gap-12` div, give it class `footer-inner`) `fromTo({ yPercent: -30 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: footerRef.current, start: "top bottom", end: "bottom bottom", scrub: true } })`; `SplitText.create(".footer-mark", { type: "chars", mask: "chars" })` and `from(split.chars, { yPercent: 100, stagger: 0.04, ease: "none", scrollTrigger: { trigger: footerRef.current, start: "top 80%", end: "bottom bottom", scrub: true } })`. Footer gets `overflow-hidden`.
- If the wordmark overflows (see Verification), lower `text-[9vw]` in 0.5vw steps until it fits at 1440, 1024 and 390.

## Critical files & anchors

- `src/components/contents/homepage/JourneyBlock.tsx` — `useEffect` timeline (pin `end: (N + 2) * 100%`, circle wipe) and `setRowState`/`initRowState` height tweens: the root of the bad line-draw and the empty black screen.
- `src/components/contents/homepage/HeroBlock.tsx` — scroll timeline positions 0.95…3.5 and `end: "+=250%"`; the only `Logo3D` caller.
- `src/components/layout/SmoothScroll.tsx` — Lenis instance; must stay stopped until `LOADER_DONE_EVENT`.
- `src/components/contents/homepage/index.tsx` — contents layer; only place allowed to import `Data`.
- `DESIGN.md` — locked tokens/rules every new element must follow.

## Verification

Run from `/home/adidi/insider/repo/personal/cv-remake`. Do not run `next build` in place (it overwrites the `.next` of the running dev server on :3000).

1. Static: `npx tsc --noEmit` and `npm run lint` — both clean.
2. Build in an isolated copy (same filesystem, hardlinked node_modules):
   ```bash
   cd .. && rm -rf .cv-build-check && mkdir .cv-build-check
   rsync -a --exclude node_modules --exclude .next --exclude .git cv-remake/ .cv-build-check/
   cp -al cv-remake/node_modules .cv-build-check/node_modules
   cd .cv-build-check && npx next build > /tmp/cv-build.log 2>&1; echo "EXIT:$?"
   grep -E "Compiled successfully|Failed to compile|Error" /tmp/cv-build.log
   cd .. && rm -rf .cv-build-check
   ```
   Expect `EXIT:0`.
3. Browser proof against the running dev server `http://localhost:3000/` with headless Chromium over CDP (recipe: skill `cdp-headless-screenshot`; `/usr/bin/chromium --headless=new --remote-debugging-port=<free port> --user-data-dir=/tmp/<unique>`; the omp `browser` tool failed to start in this environment). Scroll with `window.scrollTo` + ~1.5 s wait. At 1440x900:
   - Loader: within 5 s of navigation `document.querySelector("[data-loader]") === null` and `document.documentElement.dataset.loaded === "true"`; a screenshot ~0.8 s after navigation shows the counter.
   - Hero: screenshot after load shows headline, tags and logo (intro finished).
   - Work: at the Work pin start `getComputedStyle(track).transform` x ≈ 0; at pin end the end card's `getBoundingClientRect().right` is within 2 px of the container content's right edge. Screenshots at start/middle/end show panels moving horizontally.
   - Journey: for each of the 5 badges, `spine.isPointInStroke(new DOMPoint(cx, cy))` (badge centre in SVG coords) is `true`; scrolling to the scroll position for `stops[i]` makes row `i` `aria-current="step"` and the top bar read `0{i+1} / 05`; the dot's bounding-box centre is within 6 px of the active badge centre at that position.
   - No blank screen: screenshot every 450 px from Journey top to About bottom; load each in PIL and require pixel std-dev > 3 for every frame (the old build fails this at y≈10600).
   - Footer: `.footer-mark` `scrollWidth <= clientWidth` at 1440, 1024 and 390 widths; footer social link text colour computes to `rgb(255, 255, 255)`.
   - Cursor: dispatch a `pointermove` over a `[data-cursor="view"]` panel → cursor circle scale ≈ 1 and label opacity 1.
4. Reduced motion: `Emulation.setEmulatedMedia({ features: [{ name: "prefers-reduced-motion", value: "reduce" }] })`, reload: `document.querySelectorAll(".pin-spacer").length === 0`, every `.jb-desc` has computed opacity `1`, Work panels stack vertically, loader still disappears.
5. Phone 390x844: `document.documentElement.scrollWidth === 390`; Journey shows rail + all descriptions; Work panels stacked; screenshot the full page in 844 px steps and inspect.
6. Run the web-design-guidelines review (rules fetched from `https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md`) over every changed file; fix any animation/focus/`transition: all` finding.
7. Look at every screenshot before reporting; report checks run and results.

## Assumptions & contingencies

- The About photo uses the user's own `public/assets/hero-image.png` (shown grayscale, colour on hover). If the user prefers the placeholder, revert only that `<Image>`.
- New strings added (nothing else changes copy): "Loading…", "View" (cursor), "Archive", "All projects", "See all {n} projects", "Tech stack" (sr-only), the footer wordmark "totallynotisla".
- If `SplitText` `mask` throws or renders mis-sized lines with Archivo Black, fall back to `type: "lines,chars"` with no `mask` and wrap the heading in its existing `overflow-hidden` parent.
- If `MotionPathPlugin` `align: spine` mispositions the dot (SVG without `viewBox`), drop `align`/`alignOrigin` and position the `<g>` each update via `spine.getPointAtLength(drawnLength)` → `gsap.set(dot, { x, y })` in `onUpdate`.
- If the three pinned sections cause ScrollTrigger order glitches (wrong start positions after load), add `refreshPriority` in DOM order: Hero `3`, Work `2`, Journey `1`.
- If `motion-safe:lg:*` stacked variants do not compile in Tailwind 3.4, use `lg:motion-safe:*` instead.
