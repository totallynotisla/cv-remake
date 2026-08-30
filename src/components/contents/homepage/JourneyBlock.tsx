"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDownRight, Dot, Minus } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

type EntryType = "work" | "education" | "milestone";

type JourneyEntry = {
  year: string;
  role: string[];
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
      "Delivered 10+ client projects end-to-end - SaaS dashboards, landing pages, REST APIs.",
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

const N = JOURNEY.length;

// ── color constants ───────────────────────────────────────────────────────────
const C = {
  full: "black",
  desc: "rgba(8,7,7,0.65)",
  meta: "rgba(8,7,7,0.50)",
  dim: "rgba(8,7,7,0.35)",
  dimBorder: "rgba(8,7,7,0.25)",
  activeBadgeBg: "#A594C4",
  activeBadgeColor: "#F5F3EE",
  dimBadgeBg: "transparent",
  dimBadgeColor: "rgba(8,7,7,0.40)",
  dimBadgeBorder: "rgba(8,7,7,0.30)",
} as const;

export default function JourneyBlock() {
  const sectionRef = useRef<HTMLElement>(null);
  const stickyPanelRef = useRef<HTMLDivElement>(null);
  const spineRef = useRef<SVGPathElement>(null);
  const circleRef = useRef<SVGCircleElement>(null);
  const textContainerRef = useRef<HTMLDivElement>(null);
  const rowsRef = useRef<(HTMLElement | null)[]>([]);
  const [focusIndex, setFocusIndex] = useState(0);
  const focusRef = useRef(0);

  useEffect(() => {
    const panel = stickyPanelRef.current;
    if (!panel) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const ctx = gsap.context(() => {
      // ── intro fade-up ───────────────────────────────────────────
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

      if (reducedMotion) {
        // show all rows in full opacity
        rowsRef.current.forEach((row) => {
          if (row) initRowState(row, true);
        });
        return;
      }

      // ── initial state ───────────────────────────────────────────
      rowsRef.current.forEach((row, i) => {
        if (!row) return;
        initRowState(row, i === 0);
      });

      // ── timeline & pin + index tracker ─────────────────────────────────────
      const drawRatio = N / (N + 2);

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: panel,
          start: "top top",
          end: `+=${(N + 2) * 100}%`,
          pin: true,
          anticipatePin: 1,
          scrub: 1,
          onUpdate(self) {
            const drawProgress = Math.min(self.progress / drawRatio, 1);
            const idx = Math.min(Math.floor(drawProgress * N), N - 1);
            if (idx === focusRef.current) return;
            focusRef.current = idx;
            rowsRef.current.forEach((row, i) => {
              if (!row) return;
              const state = i < idx ? "past" : i === idx ? "active" : "future";
              setRowState(row, state);
            });
            setFocusIndex(idx);
          },
        },
      });

      if (spineRef.current) {
        const spineEl = spineRef.current;
        const len = spineEl.getTotalLength ? spineEl.getTotalLength() : 100;
        gsap.set(spineEl, {
          strokeDasharray: len,
          strokeDashoffset: len,
        });

        tl.to(spineEl, {
          strokeDashoffset: 0,
          ease: "none",
          duration: N,
        });
      }

      if (circleRef.current) {
        tl.to(circleRef.current, {
          attr: { r: 3000 },
          duration: 2,
          ease: "power2.in",
        });
      }

      if (textContainerRef.current) {
        tl.to(
          textContainerRef.current,
          {
            autoAlpha: 0,
            duration: 1.5,
            ease: "power2.in",
          },
          "<",
        );
      }
    }, sectionRef);

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="journey"
      aria-labelledby="journey-heading"
      className="relative bg-bone-white text-black"
    >
      {/* ── top bar ── */}
      <div className="border-y border-obsidian/10">
        <div className="container grid grid-cols-[1fr_auto] items-center px-1 py-1 md:grid-cols-[1fr_auto_1fr] md:px-[10px]">
          <div className="flex items-center gap-1 font-mono text-caption uppercase tracking-[0.086em]">
            <span className="font-semibold">04</span>
            <span className="text-obsidian/20">/</span>
            <span className="text-obsidian/45">Journey</span>
          </div>
          <span className="hidden text-center font-mono text-caption uppercase tracking-[0.086em] text-obsidian/30 md:block">
            Selected moments
          </span>
          <div className="flex items-center justify-end gap-1 font-mono text-caption uppercase tracking-[0.086em] text-obsidian/45">
            <span className="hidden sm:inline">In focus</span>
            <span className="tabular-nums">
              {String(focusIndex + 1).padStart(2, "0")} /{" "}
              {String(N).padStart(2, "0")}
            </span>
          </div>
        </div>
      </div>

      {/* ── intro ── */}
      <div className="container px-1 pt-5 md:px-[10px] md:pt-32 lg:pt-40">
        <div className="jb-intro grid gap-[10px] border-b border-obsidian/10 pb-4 md:grid-cols-[minmax(0,1.15fr)_minmax(16rem,0.85fr)] md:items-end md:gap-4 md:pb-6">
          <div>
            <p className="mb-6 font-mono text-caption font-semibold uppercase tracking-[0.086em] text-obsidian/45">
              Experience / 2020 <Minus size={14} className="inline-block" /> 2024
            </p>
            <h2
              id="journey-heading"
              className="max-w-4xl font-display text-[clamp(3.5rem,9vw,9rem)] leading-[0.82] tracking-[-0.07em]"
            >
              The road
              <br />
              so far.
            </h2>
          </div>
          <p className="max-w-[22rem] font-sans text-[15px] leading-[1.55] text-obsidian/55 md:pb-1 md:text-body">
            A timeline of roles, projects, and turning points that shaped the
            way I build - from first principles to working systems.
          </p>
        </div>
      </div>

      {/* ── sticky panel ── */}
      <div
        ref={stickyPanelRef}
        className="relative min-h-screen overflow-hidden"
      >
        {/* center spine - positioned at 62% of content width */}
        <div
          className="pointer-events-none container absolute inset-y-0 top-[1.5rem] left-0 right-0 z-0 hidden md:block px-1 md:px-[10px]"
          aria-hidden
        >
          <div className="relative h-full w-full">
            <div className="absolute inset-0 scale-110">
              <svg
                className="h-auto w-full text-lavender/70 overflow-visible"
                viewBox="-50 0 1280 1600"
                preserveAspectRatio="none"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  ref={spineRef}
                  d="M 662 1 C 654 120 660 260 705 330 C 740 380 820 415 925 395 C 1010 380 1085 300 1060 200 C 1030 90 870 120 800 180 C 700 265 570 380 440 428 C 300 480 10 440 5 300 C 0 180 200 170 350 215 C 490 260 550 400 660 515 C 740 600 880 570 870 480 C 860 410 700 410 640 460 C 580 510 610 630 670 720 C 730 810 730 870 655 930 C 590 980 640 1050 710 1140 C 760 1200 755 1300 725 1370 C 695 1440 675 1500 645 1556"
                  stroke="currentColor"
                  strokeWidth="25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
                <circle
                  className="z-20"
                  ref={circleRef}
                  cx="645"
                  cy="1556"
                  r="0"
                  fill="#000000"
                />
              </svg>
            </div>
          </div>
        </div>

        <div
          ref={textContainerRef}
          className="relative z-10 flex h-screen flex-col justify-start pt-[30vh]"
        >
          {/* list */}
          <div role="list" aria-label="Career journey">
            {JOURNEY.map((entry, i) => (
              <article
                key={entry.year}
                ref={(row) => {
                  rowsRef.current[i] = row;
                }}
                data-index={i}
                role="listitem"
                aria-current={i === focusIndex ? "step" : undefined}
                className="jb-row relative border-b border-obsidian/10 py-6 md:py-2"
              >
                <div className="container px-1 md:px-[10px]">
                  {/* two-column layout: name left of spine, badge on spine, meta+desc right */}
                  <div className="grid grid-cols-1 md:grid-cols-[62fr_auto_38fr] md:items-center md:gap-0">
                    {/* left: role name - right-aligned */}
                    <div className="jb-left overflow-hidden pr-6 md:text-right">
                      <h3 className="jb-role font-display text-[clamp(1.6rem,2.8vw,3rem)] leading-[0.9] tracking-[-0.055em]">
                        {entry.role.join(" ")}
                      </h3>
                      <p className="jb-org mt-2 font-mono text-caption uppercase tracking-[0.086em]">
                        {entry.org} <Dot size={16} className="inline-block" /> {entry.year}
                      </p>
                    </div>

                    {/* center: numbered badge - sits on spine */}
                    <div className="hidden md:flex md:items-center md:justify-center md:px-0 min-w-[40px]">
                      <div className="jb-badge relative z-10 flex size-[25px] shrink-0 items-center justify-center rounded-full border font-mono text-[11px] font-semibold tabular-nums aspect-square">
                        {String(i + 1).padStart(2, "0")}
                      </div>
                    </div>
                    {/* right: tag + description */}
                    <div className="jb-right overflow-hidden pl-0 md:pl-6">
                      <div className="mt-1 md:mt-0">
                        <span className="jb-tag inline-block rounded-[3px] border px-2.5 py-0.5 font-mono text-caption uppercase tracking-[0.086em]">
                          {TYPE_LABEL[entry.type]}
                        </span>
                        <p className="jb-desc mt-3 max-w-xs font-sans text-[14px] leading-[1.55] md:text-[15px]">
                          {entry.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-auto border-t border-obsidian/10">
            <div className="container flex items-center justify-between px-1 py-6 font-mono text-caption uppercase tracking-[0.086em] text-obsidian/30 md:px-[10px]">
              <span>Still building</span>
              <span aria-hidden><ArrowDownRight size={20} /></span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ── row state: animated transition ───────────────────────────────────────────

type RowState = "past" | "active" | "future";

function setRowState(row: HTMLElement, state: RowState) {
  const dur = 0.5;
  const ease = "power3.out";

  const leftEl = row.querySelector<HTMLElement>(".jb-left");
  const rightEl = row.querySelector<HTMLElement>(".jb-right");
  const roleEl = row.querySelector<HTMLElement>(".jb-role");
  const orgEl = row.querySelector<HTMLElement>(".jb-org");
  const badgeEl = row.querySelector<HTMLElement>(".jb-badge");

  gsap.to(row, {
    paddingTop: state === "past" ? "1rem" : "2rem",
    paddingBottom: state === "past" ? "1rem" : "2rem",
    duration: dur,
    ease,
  });

  if (leftEl) {
    gsap.to(leftEl, {
      height: state === "past" ? 0 : "auto",
      autoAlpha: state === "past" ? 0 : 1,
      duration: dur,
      ease,
    });
  }

  if (rightEl) {
    gsap.to(rightEl, {
      height: state === "active" ? "auto" : 0,
      autoAlpha: state === "active" ? 1 : 0,
      duration: dur,
      ease,
    });
  }

  if (roleEl) {
    gsap.to(roleEl, {
      color: state === "active" ? C.full : C.dim,
      duration: dur,
      ease,
    });
  }

  if (orgEl) {
    gsap.to(orgEl, {
      color: state === "active" ? C.meta : C.dim,
      duration: dur,
      ease,
    });
  }

  if (badgeEl) {
    gsap.to(badgeEl, {
      backgroundColor: state === "active" ? C.activeBadgeBg : C.dimBadgeBg,
      color: state === "active" ? C.activeBadgeColor : C.dimBadgeColor,
      borderColor: state === "active" ? C.activeBadgeBg : C.dimBadgeBorder,
      duration: dur,
      ease,
    });
  }
}

// ── initial state: instant, no tween ─────────────────────────────────────────

function initRowState(row: HTMLElement, isFirst: boolean) {
  const state: RowState = isFirst ? "active" : "future";

  const leftEl = row.querySelector<HTMLElement>(".jb-left");
  const rightEl = row.querySelector<HTMLElement>(".jb-right");
  const roleEl = row.querySelector<HTMLElement>(".jb-role");
  const orgEl = row.querySelector<HTMLElement>(".jb-org");
  const badgeEl = row.querySelector<HTMLElement>(".jb-badge");

  gsap.set(row, {
    paddingTop: "2rem",
    paddingBottom: "2rem",
  });

  if (leftEl) {
    gsap.set(leftEl, {
      height: "auto",
      autoAlpha: 1,
    });
  }
  if (rightEl) {
    gsap.set(rightEl, {
      height: state === "active" ? "auto" : 0,
      autoAlpha: state === "active" ? 1 : 0,
    });
  }
  if (roleEl) gsap.set(roleEl, { color: state === "active" ? C.full : C.dim });
  if (orgEl) gsap.set(orgEl, { color: state === "active" ? C.meta : C.dim });

  if (badgeEl) {
    gsap.set(badgeEl, {
      backgroundColor: state === "active" ? C.activeBadgeBg : C.dimBadgeBg,
      color: state === "active" ? C.activeBadgeColor : C.dimBadgeColor,
      borderColor: state === "active" ? C.activeBadgeBg : C.dimBadgeBorder,
    });
  }
}
