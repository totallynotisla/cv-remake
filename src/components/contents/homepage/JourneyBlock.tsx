"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDownRight, CodeXml, Dot, Globe, GraduationCap, Minus, Rocket, School } from "lucide-react";
import { gsap, ScrollTrigger, revealHeading } from "@/lib/motion";
import ShapeSwarm, { type ShapeSwarmHandle, type SwarmLayout } from "@/components/design/ShapeSwarm";

type EntryType = "education" | "freelance" | "fulltime";

type JourneyEntry = {
  year: string;
  role: string[];
  org: string;
  type: EntryType;
  description: string;
};

const JOURNEY: JourneyEntry[] = [
  {
    year: "2022",
    role: ["Vocational", "High School"],
    org: "SMK TI Bali Global Denpasar",
    type: "education",
    description: "Vocational IT high school in Denpasar, where my path into software started.",
  },
  {
    year: "2024 – Now",
    role: ["Computer", "Science"],
    org: "ITB STIKOM Bali, Renon",
    type: "education",
    description: "Studying algorithms, systems, and software engineering fundamentals.",
  },
  {
    year: "2025 – 2026",
    role: ["Software", "Developer"],
    org: "Ryuga Studio",
    type: "freelance",
    description: "Freelance software development for Ryuga Studio.",
  },
  {
    year: "2025",
    role: ["Web", "Developer"],
    org: "Gretiva Artha Group",
    type: "freelance",
    description: "Freelance web development for Gretiva Artha Group.",
  },
  {
    year: "Now",
    role: ["Software", "Developer"],
    org: "PT. Catalyst Inertia",
    type: "fulltime",
    description: "Building and shipping software full-time at PT. Catalyst Inertia.",
  },
];

const TYPE_LABEL: Record<EntryType, string> = {
  education: "Education",
  freelance: "Freelance",
  fulltime: "Full-time",
};

const N = JOURNEY.length;

/** Swarm shape per entry, same order as JOURNEY. */
const SHAPES = [School, GraduationCap, CodeXml, Globe, Rocket];

const LAVENDER = "#A594C4";

/** Desktop: shape sits behind the description column. Narrow: right of the rail, behind the list. */
const swarmLayout: SwarmLayout = (w, h) =>
  w >= 1024
    ? { cx: w * 0.78, cy: h * 0.52, size: Math.min(h * 0.56, w * 0.28) }
    : { cx: w * 0.68, cy: h * 0.42, size: Math.min(w * 0.6, h * 0.45) };

// ── color constants ───────────────────────────────────────────────────────────
const C = {
  full: "#FFFFFF",
  pastRole: "rgba(255,255,255,0.55)",
  meta: "rgba(255,255,255,0.50)",
  dim: "rgba(255,255,255,0.28)",
  activeBadgeBg: LAVENDER,
  activeBadgeColor: "#080707",
  dimBadgeBg: "#000000",
  dimBadgeColor: "rgba(255,255,255,0.40)",
  dimBadgeBorder: "rgba(255,255,255,0.25)",
} as const;

/** Asterisk arm thickness in its 100-unit box. The arms always cover a centre disc of radius ARM / 2. */
const ARM = 22;

/** Sideways excursion of the S-weave control points (px). Max offset of the curve is 0.75 * A. */
const WEAVE = 96;

/**
 * Builds an S-curve through the centre of every badge (in panel-local px; the SVG has no viewBox)
 * and writes it to both paths. Returns each badge's position along the curve as a 0..1 fraction.
 */
function buildSpine(
  panel: HTMLElement,
  badges: HTMLElement[],
  track: SVGPathElement,
  spine: SVGPathElement,
): number[] {
  const pr = panel.getBoundingClientRect();
  const pts = badges.map((b) => {
    const r = b.getBoundingClientRect();
    return { x: r.left + r.width / 2 - pr.left, y: r.top + r.height / 2 - pr.top };
  });
  if (pts.length === 0) return [];
  const last = pts[pts.length - 1];
  const all = [{ x: pts[0].x, y: 0 }, ...pts, { x: last.x, y: pr.height }];
  const start = `M ${all[0].x} ${all[0].y}`;
  const segs = all.slice(1).map((b, i) => {
    const a = all[i];
    const dy = b.y - a.y;
    const dir = i % 2 === 0 ? 1 : -1;
    return ` C ${a.x + dir * WEAVE} ${a.y + dy * 0.25} ${b.x + dir * WEAVE} ${b.y - dy * 0.25} ${b.x} ${b.y}`;
  });

  const stopLens = badges.map((_, i) => {
    spine.setAttribute("d", start + segs.slice(0, i + 1).join(""));
    return spine.getTotalLength();
  });
  const d = start + segs.join("");
  spine.setAttribute("d", d);
  track.setAttribute("d", d);
  const total = spine.getTotalLength() || 1;
  return stopLens.map((l) => l / total);
}

/**
 * Lavender sheet left behind once the asterisk has covered the stage: the full stage rect plus a
 * bottom edge that bulges into a travelling wave as the stage scrolls away (`q` 0 → 1).
 * The edge never rises above the stage bottom, so nothing of the stage shows through. Below 1024px
 * the bulge stays shallower than the panel's top padding, so it never covers the first entry.
 */
function sheetPath(w: number, h: number, q: number): string {
  const cap = w < 1024 ? Math.min(w * 0.12, 72) : 240;
  const amp = Math.min(h * 0.24, cap) * Math.sin(Math.PI * q);
  const n = 8;
  const pts = Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n;
    return { x: w * u, y: h + amp * (0.55 + 0.45 * Math.sin(u * Math.PI * 2.3 + q * 6)) };
  });
  // Catmull-Rom through the edge points, right to left.
  const edge = pts.reverse();
  let d = `M 0 0 L ${w} 0 L ${edge[0].x} ${edge[0].y}`;
  for (let i = 0; i < n; i++) {
    const p0 = edge[Math.max(i - 1, 0)];
    const p1 = edge[i];
    const p2 = edge[i + 1];
    const p3 = edge[Math.min(i + 2, n)];
    d += ` C ${p1.x + (p2.x - p0.x) / 6} ${p1.y + (p2.y - p0.y) / 6} ${p2.x - (p3.x - p1.x) / 6} ${p2.y - (p3.y - p1.y) / 6} ${p2.x} ${p2.y}`;
  }
  return `${d} Z`;
}

export default function JourneyBlock() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const starRef = useRef<SVGGElement>(null);
  const sheetRef = useRef<SVGPathElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<SVGPathElement>(null);
  const spineRef = useRef<SVGPathElement>(null);
  const dotRef = useRef<SVGGElement>(null);
  const swarmRef = useRef<ShapeSwarmHandle>(null);
  const rowsRef = useRef<(HTMLLIElement | null)[]>([]);
  const [focusIndex, setFocusIndex] = useState(0);
  const focusRef = useRef(0);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const starEl = starRef.current;
    const sheet = sheetRef.current;
    const panel = panelRef.current;
    const track = trackRef.current;
    const spine = spineRef.current;
    const dot = dotRef.current;
    if (!section || !stage || !starEl || !sheet || !panel || !track || !spine || !dot) return;

    const rows = rowsRef.current.filter((r): r is HTMLLIElement => r !== null);
    const badges = rows
      .map((r) => r.querySelector<HTMLElement>(".jb-badge"))
      .filter((b): b is HTMLElement => b !== null);
    const heading = section.querySelector<HTMLElement>("#journey-heading");

    // The swarm only takes entry shapes once the panel has come into view; before that it is a cloud.
    let gathered = false;
    const focus = (idx: number) => {
      if (idx === focusRef.current) return;
      focusRef.current = idx;
      rows.forEach((row, i) => setRowState(row, i < idx ? "past" : i === idx ? "active" : "future", true));
      setFocusIndex(idx);
      if (gathered) swarmRef.current?.setShape(idx);
    };

    // ── stage geometry: the asterisk sits on the heading's slot, in stage-local px ──
    const geo = { w: 0, h: 0, cx: 0, cy: 0, unit: 1, cover: 1 };
    // z: 0 → 1 zoom progress (scale grows exponentially, cover^z); pop: entrance scale.
    const star = { z: 0, r: 0, pop: 1 };
    const wave = { q: 0 };
    const paintStar = () => {
      const s = geo.unit * Math.pow(geo.cover, star.z) * star.pop;
      starEl.setAttribute("transform", `translate(${geo.cx} ${geo.cy}) rotate(${star.r}) scale(${s})`);
    };
    const paintSheet = () => sheet.setAttribute("d", sheetPath(geo.w, geo.h, wave.q));
    const measure = () => {
      // Queried each time: SplitText's autoSplit re-creates the heading's nodes on re-split.
      const slot = section.querySelector<HTMLElement>(".jb-star-slot");
      if (!slot) return;
      const sr = stage.getBoundingClientRect();
      const r = slot.getBoundingClientRect();
      // Remove the intro's own tweened offsets (reveal rise, zoom drift) so the star sits on the slot's
      // resting position whatever moment this runs at.
      let dy = 0;
      for (let el = slot.parentElement; el && el !== stage; el = el.parentElement) {
        dy += Number(gsap.getProperty(el, "y")) || 0;
      }
      geo.w = sr.width;
      geo.h = sr.height;
      geo.cx = r.left - sr.left + r.width / 2;
      geo.cy = r.top - sr.top + r.height / 2 - dy;
      geo.unit = r.width / 100;
      const far = Math.max(
        Math.hypot(geo.cx, geo.cy),
        Math.hypot(geo.w - geo.cx, geo.cy),
        Math.hypot(geo.cx, geo.h - geo.cy),
        Math.hypot(geo.w - geo.cx, geo.h - geo.cy),
      );
      // Scale at which the arms' solid centre disc reaches the farthest stage corner.
      geo.cover = (far / ((ARM / 2) * geo.unit)) * 1.05;
      paintStar();
      paintSheet();
    };
    measure();
    ScrollTrigger.addEventListener("refresh", measure);

    const mm = gsap.matchMedia(section);

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        ".jb-intro > *",
        { autoAlpha: 0, y: 24 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: { trigger: ".jb-intro", start: "top 82%" },
        },
      );
      if (heading) revealHeading(heading);

      star.pop = 0;
      paintStar();
      gsap.to(star, {
        pop: 1,
        duration: 1.1,
        delay: 0.35,
        ease: "back.out(2.2)",
        // Re-measure here: by now the heading has been split into masked lines, which moves the slot.
        onStart: measure,
        onUpdate: paintStar,
        scrollTrigger: { trigger: heading ?? stage, start: "top 85%", once: true },
      });

      // Pinned: the asterisk spins and zooms until it floods the stage, then a flat sheet takes over.
      const zoom = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: stage, start: "top top", end: "+=130%", pin: true, scrub: 0.5 },
      });
      zoom
        .to(star, { z: 1, r: 150, duration: 0.85, ease: "power2.in", onUpdate: paintStar }, 0)
        .to(".jb-intro", { autoAlpha: 0, y: -40, duration: 0.5, ease: "power1.in" }, 0.15)
        .set(sheet, { autoAlpha: 1 }, 0.85)
        .set(starEl, { autoAlpha: 0 }, 0.85)
        .to({}, { duration: 0.15 });

      // Unpinned: the stage scrolls away and the sheet's bottom edge rolls into a wave as it lifts.
      const zoomST = zoom.scrollTrigger;
      gsap.fromTo(
        wave,
        { q: 0 },
        {
          q: 1,
          ease: "none",
          onUpdate: paintSheet,
          scrollTrigger: {
            trigger: stage,
            start: () => zoomST?.end ?? 0,
            end: () => (zoomST?.end ?? 0) + geo.h,
            scrub: 0.5,
          },
        },
      );

      // The flock gathers as the panel rises out from under the sheet.
      ScrollTrigger.create({
        trigger: panel,
        start: "top 70%",
        onEnter: () => {
          gathered = true;
          swarmRef.current?.setShape(focusRef.current);
        },
        onLeaveBack: () => {
          gathered = false;
          swarmRef.current?.setShape(-1);
        },
      });
    });

    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      let stops = buildSpine(panel, badges, track, spine);
      let total = spine.getTotalLength();
      const rebuild = () => {
        stops = buildSpine(panel, badges, track, spine);
        total = spine.getTotalLength();
      };
      ScrollTrigger.addEventListener("refreshInit", rebuild);

      focusRef.current = 0;
      setFocusIndex(0);
      rows.forEach((row, i) => initRowState(row, i === 0 ? "active" : "future", true));

      gsap.to(".jb-dot-halo", {
        scale: 1.8,
        autoAlpha: 0,
        duration: 1.4,
        repeat: -1,
        ease: "power2.out",
        transformOrigin: "50% 50%",
      });

      // One proxy drives line, dot and row focus so all three stay in step with the scrubbed draw.
      const draw = { p: 0 };
      const render = () => {
        const len = draw.p * total;
        gsap.set(spine, { strokeDasharray: `${total} ${total}`, strokeDashoffset: total - len });
        const pt = spine.getPointAtLength(len);
        gsap.set(dot, { x: pt.x, y: pt.y });
        let idx = 0;
        stops.forEach((s, i) => {
          if (draw.p >= s - 0.002) idx = i;
        });
        focus(idx);
      };
      render();

      gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: panel,
          start: "top top",
          end: () => `+=${N * 70}%`,
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onRefresh: render,
        },
      }).fromTo(draw, { p: 0 }, { p: 1, duration: 1, onUpdate: render }, 0);

      return () => ScrollTrigger.removeEventListener("refreshInit", rebuild);
    });

    mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
      rows.forEach((row, i) => {
        initRowState(row, "future", false);
        const fill = row.querySelector<HTMLElement>(".jb-rail-fill");
        if (fill) {
          gsap.fromTo(
            fill,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: "none",
              scrollTrigger: { trigger: row, start: "top 65%", end: "bottom 65%", scrub: true },
            },
          );
        }
        ScrollTrigger.create({
          trigger: row,
          start: "top 65%",
          onEnter: () => {
            setRowState(row, "active", false);
            swarmRef.current?.setShape(i);
          },
          onLeaveBack: () => {
            setRowState(row, "future", false);
            swarmRef.current?.setShape(i - 1);
          },
        });
      });
    });

    mm.add("(prefers-reduced-motion: reduce)", () => {
      rows.forEach((row) => initRowState(row, "active", true));
      gsap.set(".jb-rail-fill", { scaleY: 1 });
      gsap.set(dot, { autoAlpha: 0 });
      star.pop = 1;
      paintStar();
    });

    mm.add("(min-width: 1024px) and (prefers-reduced-motion: reduce)", () => {
      buildSpine(panel, badges, track, spine);
      const rebuild = () => {
        buildSpine(panel, badges, track, spine);
      };
      ScrollTrigger.addEventListener("refreshInit", rebuild);
      return () => ScrollTrigger.removeEventListener("refreshInit", rebuild);
    });

    return () => {
      ScrollTrigger.removeEventListener("refresh", measure);
      mm.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="journey"
      aria-labelledby="journey-heading"
      className="relative bg-pure-black text-bone-white"
    >
      {/* ── stage: pinned while the asterisk floods it, then lifts away as a lavender sheet ── */}
      <div ref={stageRef} className="jb-stage relative z-20 flex min-h-[100svh] flex-col bg-pure-black">
        <div className="border-y border-bone-white/10">
          <div className="container grid grid-cols-[1fr_auto] items-center px-5 py-1 md:grid-cols-[1fr_auto_1fr] md:px-[10px]">
            <div className="flex items-center gap-1 font-mono text-caption uppercase tracking-[0.086em]">
              <span className="font-semibold">04</span>
              <span className="text-bone-white/20">/</span>
              <span className="text-bone-white/45">Journey</span>
            </div>
            <span className="hidden text-center font-mono text-caption uppercase tracking-[0.086em] text-bone-white/30 md:block">
              Selected moments
            </span>
            <div className="flex items-center justify-end gap-1 font-mono text-caption uppercase tracking-[0.086em] text-bone-white/45">
              <span className="hidden sm:inline">In focus</span>
              <span className="jb-counter tabular-nums">
                {String(focusIndex + 1).padStart(2, "0")} /{" "}
                {String(N).padStart(2, "0")}
              </span>
            </div>
          </div>
        </div>

        <div className="container mt-auto px-5 pb-10 pt-5 md:px-[10px] md:pb-16 md:pt-32">
          <div className="jb-intro grid gap-[10px] border-b border-bone-white/10 pb-4 md:grid-cols-[minmax(0,1.15fr)_minmax(16rem,0.85fr)] md:items-end md:gap-4 md:pb-6">
            <div>
              <p className="mb-6 font-mono text-caption font-semibold uppercase tracking-[0.086em] text-bone-white/45">
                Experience / 2022 <Minus size={14} className="inline-block" /> Now
              </p>
              <h2
                id="journey-heading"
                className="max-w-4xl font-display text-[clamp(3.5rem,9vw,9rem)] leading-[0.82] tracking-[-0.07em]"
              >
                The road
                <br />
                so far
                <span aria-hidden className="jb-star-slot ml-[0.08em] inline-block size-[0.5em] align-top" />
              </h2>
            </div>
            <p className="max-w-[22rem] font-sans text-[15px] leading-[1.55] text-bone-white/55 md:pb-1 md:text-body">
              A timeline of roles, projects, and turning points that shaped the
              way I build - from first principles to working systems.
            </p>
          </div>
        </div>

        <svg
          aria-hidden
          className="pointer-events-none absolute left-0 top-0 h-full w-full overflow-visible"
        >
          <path ref={sheetRef} fill={LAVENDER} className="invisible opacity-0" />
          <g ref={starRef} fill={LAVENDER} transform="scale(0)">
            {[0, 60, 120].map((deg) => (
              <rect key={deg} x={-50} y={-ARM / 2} width={100} height={ARM} rx={3} transform={`rotate(${deg})`} />
            ))}
          </g>
        </svg>
      </div>

      {/* ── pinned panel ── */}
      {/* overflow-clip (not hidden) keeps the sticky swarm working while stopping it spilling past the panel */}
      <div ref={panelRef} className="jb-panel relative overflow-clip lg:h-screen lg:overflow-visible">
        <div className="pointer-events-none sticky top-0 -mb-[100svh] h-[100svh] opacity-40 lg:absolute lg:inset-0 lg:mb-0 lg:h-full lg:opacity-80">
          <ShapeSwarm ref={swarmRef} shapes={SHAPES} layout={swarmLayout} color={LAVENDER} className="size-full" />
        </div>

        <svg
          aria-hidden
          className="pointer-events-none absolute inset-0 hidden h-full w-full overflow-visible lg:block"
        >
          <path
            ref={trackRef}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            strokeLinecap="round"
            className="text-bone-white/15"
          />
          <path
            ref={spineRef}
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            strokeLinecap="round"
            className="text-lavender"
          />
          <g ref={dotRef}>
            <circle className="jb-dot-halo text-lavender/30" r={14} fill="currentColor" />
            <circle r={6} className="text-lavender" fill="currentColor" />
          </g>
        </svg>

        <ol
          aria-label="Career journey"
          className="container relative z-10 flex flex-col px-5 pb-10 pt-16 md:px-[10px] lg:h-full lg:justify-center lg:pb-12 lg:pt-24"
        >
          {JOURNEY.map((entry, i) => (
            <li
              key={entry.year}
              ref={(row) => {
                rowsRef.current[i] = row;
              }}
              aria-current={i === focusIndex ? "step" : undefined}
              className="jb-row grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 py-6 lg:flex-1 lg:grid-cols-[minmax(0,1fr)_6rem_minmax(0,1fr)] lg:items-center lg:gap-x-0 lg:py-0"
            >
              <div className="jb-badge-cell relative col-start-1 row-span-2 row-start-1 flex justify-center self-stretch lg:col-start-2 lg:row-span-1 lg:items-center lg:self-auto">
                <span
                  aria-hidden
                  className="jb-rail absolute -bottom-6 -top-6 left-[calc(50%-0.5px)] w-px bg-bone-white/15 lg:hidden"
                />
                <span
                  aria-hidden
                  className="jb-rail-fill absolute -bottom-6 -top-6 left-[calc(50%-0.5px)] w-px origin-top scale-y-0 bg-lavender lg:hidden"
                />
                <span className="jb-badge relative z-10 flex size-7 items-center justify-center rounded-full border bg-pure-black font-mono text-[11px] font-semibold tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>

              <div className="jb-left col-start-2 row-start-1 lg:col-start-1 lg:pr-10 lg:text-right">
                <h3 className="jb-role font-display text-[clamp(1.6rem,2.8vw,3rem)] leading-[0.9] tracking-[-0.055em]">
                  {entry.role.join(" ")}
                </h3>
                <p className="jb-org mt-2 font-mono text-caption uppercase tracking-[0.086em]">
                  {entry.org} <Dot size={16} className="inline-block" /> {entry.year}
                </p>
              </div>

              <div className="jb-right col-start-2 row-start-2 mt-3 lg:col-start-3 lg:row-start-1 lg:mt-0 lg:pl-10">
                <span className="jb-tag inline-block rounded-[3px] border border-bone-white/40 px-2.5 py-0.5 font-mono text-caption uppercase tracking-[0.086em]">
                  {TYPE_LABEL[entry.type]}
                </span>
                <p className="jb-desc mt-3 max-w-xs font-sans text-[14px] leading-[1.55] text-bone-white/80 md:text-[15px]">
                  {entry.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="border-t border-bone-white/10">
        <div className="container flex items-center justify-between px-5 py-6 font-mono text-caption uppercase tracking-[0.086em] text-bone-white/30 md:px-[10px]">
          <span>Still building</span>
          <span aria-hidden><ArrowDownRight size={20} /></span>
        </div>
      </div>
    </section>
  );
}

// ── row state ─────────────────────────────────────────────────────────────────

type RowState = "past" | "active" | "future";

function rowStyles(state: RowState) {
  return {
    role: { color: state === "active" ? C.full : state === "past" ? C.pastRole : C.dim },
    org: { color: state === "active" ? C.meta : C.dim },
    badge:
      state === "active"
        ? { backgroundColor: C.activeBadgeBg, color: C.activeBadgeColor, borderColor: C.activeBadgeBg }
        : state === "past"
          ? { backgroundColor: C.dimBadgeBg, color: C.full, borderColor: C.activeBadgeBg }
          : { backgroundColor: C.dimBadgeBg, color: C.dimBadgeColor, borderColor: C.dimBadgeBorder },
    right: state === "active" ? { autoAlpha: 1, y: 0 } : { autoAlpha: 0, y: 12 },
  };
}

function parts(row: HTMLElement) {
  return {
    role: row.querySelector<HTMLElement>(".jb-role"),
    org: row.querySelector<HTMLElement>(".jb-org"),
    badge: row.querySelector<HTMLElement>(".jb-badge"),
    right: row.querySelector<HTMLElement>(".jb-right"),
  };
}

function setRowState(row: HTMLElement, state: RowState, toggleDesc: boolean) {
  const tween = { duration: 0.5, ease: "power3.out", overwrite: "auto" as const };
  const el = parts(row);
  const s = rowStyles(state);
  if (el.role) gsap.to(el.role, { ...s.role, ...tween });
  if (el.org) gsap.to(el.org, { ...s.org, ...tween });
  if (el.badge) {
    gsap.to(el.badge, { ...s.badge, ...tween });
    if (state === "active") {
      gsap.fromTo(el.badge, { scale: 1.35 }, { scale: 1, duration: 0.6, ease: "back.out(3)" });
    }
  }
  if (toggleDesc && el.right) gsap.to(el.right, { ...s.right, ...tween });
}

function initRowState(row: HTMLElement, state: RowState, toggleDesc: boolean) {
  const el = parts(row);
  const s = rowStyles(state);
  if (el.role) gsap.set(el.role, s.role);
  if (el.org) gsap.set(el.org, s.org);
  if (el.badge) gsap.set(el.badge, s.badge);
  if (toggleDesc && el.right) gsap.set(el.right, s.right);
}
