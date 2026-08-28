"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

type EntryType = "work" | "education" | "milestone";

type JourneyEntry = {
  year: string;
  role: string[];   // split lines for display stacking
  org: string;
  type: EntryType;
  description: string;
};

const JOURNEY: JourneyEntry[] = [
  {
    year: "2024",
    role: ["Senior Fullstack", "Engineer"],
    org: "Company / Studio",
    type: "work",
    description:
      "Lead architecture on production-scale apps. Shaped design systems and mentored junior devs.",
  },
  {
    year: "2023",
    role: ["Fullstack", "Developer"],
    org: "Freelance",
    type: "work",
    description:
      "Delivered 10+ client projects end-to-end — SaaS dashboards, landing pages, REST APIs.",
  },
  {
    year: "2022",
    role: ["Frontend", "Developer"],
    org: "Agency / Startup",
    type: "work",
    description:
      "Built pixel-perfect UIs with React & Next.js. Bridged design handoffs from Figma.",
  },
  {
    year: "2021",
    role: ["First Product", "Shipped"],
    org: "Milestone",
    type: "milestone",
    description:
      "Launched first public product. Learned the hard lessons about real-world scalability.",
  },
  {
    year: "2020",
    role: ["Computer", "Science"],
    org: "University",
    type: "education",
    description:
      "Studied algorithms, systems, and software engineering fundamentals.",
  },
];

const TYPE_LABEL: Record<EntryType, string> = {
  work: "Work",
  education: "Education",
  milestone: "Milestone",
};

// ─── SPINE COLUMN ─────────────────────────────────────────────────────────────
// Grid: [1fr  80px  1fr] — the 80px center column's mid is mathematically at
// left: 50% of the padded container, regardless of px-6/px-10 gutter.
// SVG is set left:50% so spine and badge column always coincide.

export default function JourneyBlock() {
  const sectionRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const spineRef = useRef<SVGPathElement>(null);
  const [focusIndex, setFocusIndex] = useState(0);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // ── Section header entrance ──────────────────────────────────────────
      gsap.fromTo(
        ".jb-header",
        { yPercent: 12, autoAlpha: 0 },
        {
          yPercent: 0,
          autoAlpha: 1,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: { trigger: ".jb-header", start: "top 85%" },
        },
      );

      // ── Spine draw on scroll ─────────────────────────────────────────────
      // Placeholder: strokeDashoffset scrub. When GSAP DrawSVG Club plugin is
      // added, replace with:
      //   gsap.fromTo(spineRef.current, { drawSVG: "0%" }, { drawSVG: "100%",
      //     ease: "none", scrollTrigger: { trigger: timelineRef.current,
      //     start: "top 60%", end: "bottom 70%", scrub: 1.5 } })
      if (spineRef.current) {
        const len = spineRef.current.getTotalLength();
        gsap.set(spineRef.current, {
          strokeDasharray: len,
          strokeDashoffset: len,
        });
        gsap.to(spineRef.current, {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: {
            trigger: timelineRef.current,
            start: "top 60%",
            end: "bottom 70%",
            scrub: 1.5,
          },
        });
      }

      // ── Row entrance ─────────────────────────────────────────────────────
      gsap.fromTo(
        ".jb-row",
        { autoAlpha: 0, yPercent: 6 },
        {
          autoAlpha: 1,
          yPercent: 0,
          duration: 0.7,
          stagger: 0.1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: timelineRef.current,
            start: "top 78%",
          },
        },
      );

      // ── Per-entry active focus tracking ──────────────────────────────────
      const rows = gsap.utils.toArray<HTMLElement>(".jb-row");
      rows.forEach((row, i) => {
        ScrollTrigger.create({
          trigger: row,
          start: "top 58%",
          end: "bottom 58%",
          onEnter: () => {
            rows.forEach((r) => r.classList.remove("is-active"));
            row.classList.add("is-active");
            setFocusIndex(i);
          },
          onEnterBack: () => {
            rows.forEach((r) => r.classList.remove("is-active"));
            row.classList.add("is-active");
            setFocusIndex(i);
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="journey"
      className="relative bg-bone-white"
    >
      {/* ── Sticky meta bar ─────────────────────────────────────────────── */}
      <div className="sticky top-0 z-20 border-b border-obsidian/8 bg-bone-white/90 backdrop-blur-sm">
        <div className="grid grid-cols-[1fr_80px_1fr] px-6 py-[14px] md:px-10">
          {/* Left: section id */}
          <div className="flex items-center gap-10">
            <span className="font-mono text-caption font-semibold uppercase tracking-[0.086em] text-obsidian">
              04
            </span>
            <span className="font-mono text-caption text-obsidian/20">/</span>
            <span className="font-mono text-caption uppercase tracking-[0.086em] text-obsidian/40">
              Journey
            </span>
          </div>

          {/* Center: spine hairline continuation */}
          <div className="relative">
            <div className="absolute inset-x-1/2 top-0 bottom-0 w-px bg-obsidian/10" />
          </div>

          {/* Right: focus counter */}
          <div className="flex items-center justify-end gap-10">
            <span className="hidden sm:block font-mono text-caption uppercase tracking-[0.086em] text-obsidian/25">
              In Focus
            </span>
            <span className="font-mono text-caption text-obsidian/40 tabular-nums">
              {String(focusIndex + 1).padStart(2, "0")}&nbsp;/&nbsp;
              {String(JOURNEY.length).padStart(2, "0")}
            </span>
          </div>
        </div>
      </div>

      {/* ── Section header ──────────────────────────────────────────────── */}
      <div className="jb-header grid grid-cols-[1fr_80px_1fr] px-6 md:px-10 pt-[4rem] pb-[3rem] border-b border-obsidian/8">
        {/* Left: big heading */}
        <div className="pr-10 flex flex-col justify-end">
          <h2 className="font-display text-[clamp(2.6rem,4.5vw,5rem)] leading-[0.92] tracking-[-0.04em] text-obsidian uppercase">
            The Road<br className="hidden md:block" /> So Far
          </h2>
        </div>

        {/* Center: spine hairline */}
        <div className="relative">
          <div className="absolute inset-x-1/2 top-0 bottom-0 w-px bg-obsidian/10" />
        </div>

        {/* Right: sub text */}
        <div className="pl-10 flex items-end">
          <p className="font-sans text-body text-obsidian/45 leading-[1.55] max-w-[20rem]">
            A timeline of roles, projects, and turning points that shaped the
            way I build.
          </p>
        </div>
      </div>

      {/* ── Timeline ────────────────────────────────────────────────────── */}
      <div ref={timelineRef} className="relative">

        {/* SVG spine — positioned at left:50% (aligns with grid center col).
            Ready for GSAP DrawSVG: swap strokeDashoffset block with drawSVG. */}
        <svg
          className="absolute top-0 left-1/2 -translate-x-1/2 h-full w-[2px] pointer-events-none"
          viewBox="0 0 2 1000"
          preserveAspectRatio="none"
          aria-hidden
        >
          <path
            ref={spineRef}
            d="M1 0 L1 1000"
            stroke="#080707"
            strokeWidth="1"
            strokeOpacity="0.12"
            fill="none"
            strokeLinecap="round"
          />
        </svg>

        {/* Desktop timeline rows */}
        {JOURNEY.map((entry, i) => (
          <div
            key={i}
            data-index={i}
            className={cn(
              "jb-row group",
              "grid grid-cols-[1fr_80px_1fr]",
              "border-b border-obsidian/8",
              i === 0 && "is-active",
            )}
          >
            {/* Left col: role + org ← right-aligned toward spine */}
            <div className="px-6 md:px-10 py-[3.5rem] flex flex-col justify-center items-end text-right gap-8">
              {/* Role — dims when inactive */}
              <h3
                className={cn(
                  "font-display leading-[0.92] tracking-[-0.04em] uppercase",
                  "text-[clamp(1.75rem,2.8vw,2.8rem)]",
                  "text-obsidian/18 group-[.is-active]:text-obsidian",
                  "transition-colors duration-500",
                )}
              >
                {entry.role.map((line, j) => (
                  <span key={j} className="block">
                    {line}
                  </span>
                ))}
              </h3>

              {/* Org */}
              <span
                className={cn(
                  "font-mono text-caption uppercase tracking-[0.086em]",
                  "text-obsidian/15 group-[.is-active]:text-obsidian/38",
                  "transition-colors duration-500",
                )}
              >
                {entry.org}
              </span>
            </div>

            {/* Center col: year badge — sits on spine */}
            <div className="relative flex items-center justify-center">
              {/* Spine hairline through this cell */}
              <div className="absolute inset-x-1/2 top-0 bottom-0 w-px bg-obsidian/10" />

              {/* Year badge */}
              <div
                className={cn(
                  "relative z-10",
                  "flex items-center justify-center",
                  "h-[22px] px-8 rounded-[3px]",
                  "font-mono text-[10px] font-semibold uppercase tracking-[0.086em]",
                  "border transition-all duration-300",
                  // inactive
                  "bg-bone-white border-obsidian/18 text-obsidian/28",
                  // active
                  "group-[.is-active]:bg-obsidian group-[.is-active]:border-obsidian group-[.is-active]:text-bone-white",
                )}
              >
                {entry.year}
              </div>
            </div>

            {/* Right col: description + type tag */}
            <div className="px-6 md:px-10 py-[3.5rem] flex flex-col justify-center gap-16">
              <p
                className={cn(
                  "font-sans text-body leading-[1.55] max-w-xs",
                  "text-obsidian/22 group-[.is-active]:text-obsidian/65",
                  "transition-colors duration-500",
                )}
              >
                {entry.description}
              </p>
              <span
                className={cn(
                  "self-start font-mono text-caption uppercase tracking-[0.086em]",
                  "border rounded-[3px] px-8 py-[3px]",
                  "border-obsidian/10 text-obsidian/20",
                  "group-[.is-active]:border-obsidian/22 group-[.is-active]:text-obsidian/38",
                  "transition-colors duration-500",
                )}
              >
                {TYPE_LABEL[entry.type]}
              </span>
            </div>
          </div>
        ))}

        {/* Origin cap */}
        <div className="grid grid-cols-[1fr_80px_1fr] px-6 md:px-10 py-20">
          <div />
          <div className="relative flex items-center justify-center">
            <div className="absolute inset-x-1/2 top-0 bottom-1/2 w-px bg-obsidian/10" />
            <div className="relative z-10 w-[10px] h-[10px] rounded-full border border-obsidian/25 bg-bone-white" />
          </div>
          <div className="pl-10 flex items-center">
            <span className="font-mono text-caption uppercase tracking-[0.086em] text-obsidian/20">
              The beginning
            </span>
          </div>
        </div>
      </div>

      {/* ── Mobile fallback — stacked single-col list ─────────────────────
          Hidden on md+ where the grid layout is used.                       */}
      {/* Mobile is handled by the same grid since grid-cols are always present;
          text wraps naturally on small screens. No separate block needed.   */}
    </section>
  );
}
