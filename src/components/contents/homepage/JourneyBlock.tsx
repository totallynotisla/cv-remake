"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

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

const N = JOURNEY.length;

// ── color constants ───────────────────────────────────────────────────────────
const C = {
  full: "#080707",
  desc: "rgba(8,7,7,0.65)",
  meta: "rgba(8,7,7,0.50)",
  dim: "rgba(8,7,7,0.18)",
  dimBorder: "rgba(8,7,7,0.12)",
  activeBadgeBg: "#080707",
  activeBadgeColor: "#F5F3EE",
  dimBadgeBg: "transparent",
  dimBadgeColor: "rgba(8,7,7,0.25)",
  dimBadgeBorder: "rgba(8,7,7,0.18)",
} as const;

export default function JourneyBlock() {
  const sectionRef = useRef<HTMLElement>(null);
  const stickyPanelRef = useRef<HTMLDivElement>(null);
  const spineRef = useRef<SVGLineElement>(null);
  const rowsRef = useRef<(HTMLElement | null)[]>([]);
  const [focusIndex, setFocusIndex] = useState(0);
  const focusRef = useRef(0);

  useEffect(() => {
    const panel = stickyPanelRef.current;
    if (!panel) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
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
        }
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

      // ── spine draw, scrubbed ────────────────────────────────────
      if (spineRef.current) {
        const spineEl = spineRef.current;
        const len = spineEl.getTotalLength ? spineEl.getTotalLength() : 100;
        gsap.set(spineEl, {
          strokeDasharray: len,
          strokeDashoffset: len,
        });
        gsap.to(spineEl, {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: {
            trigger: panel,
            start: "top top",
            end: `+=${N * 100}%`,
            scrub: 1,
          },
        });
      }

      // ── pin + index tracker ─────────────────────────────────────
      ScrollTrigger.create({
        trigger: panel,
        start: "top top",
        end: `+=${N * 100}%`,
        pin: true,
        anticipatePin: 1,
        onUpdate(self) {
          const idx = Math.min(Math.floor(self.progress * N), N - 1);
          if (idx === focusRef.current) return;
          focusRef.current = idx;
          rowsRef.current.forEach((row, i) => {
            if (!row) return;
            const state = i < idx ? "past" : i === idx ? "active" : "future";
            setRowState(row, state);
          });
          setFocusIndex(idx);
        },
      });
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
      className="relative bg-bone-white text-obsidian"
    >
      {/* ── top bar ── */}
      <div className="border-y border-obsidian/10">
        <div className="container grid grid-cols-[1fr_auto] items-center px-4 py-4 md:grid-cols-[1fr_auto_1fr] md:px-10">
          <div className="flex items-center gap-4 font-mono text-caption uppercase tracking-[0.086em]">
            <span className="font-semibold">04</span>
            <span className="text-obsidian/20">/</span>
            <span className="text-obsidian/45">Journey</span>
          </div>
          <span className="hidden text-center font-mono text-caption uppercase tracking-[0.086em] text-obsidian/30 md:block">
            Selected moments
          </span>
          <div className="flex items-center justify-end gap-4 font-mono text-caption uppercase tracking-[0.086em] text-obsidian/45">
            <span className="hidden sm:inline">In focus</span>
            <span className="tabular-nums">
              {String(focusIndex + 1).padStart(2, "0")} /{" "}
              {String(N).padStart(2, "0")}
            </span>
          </div>
        </div>
      </div>

      {/* ── intro ── */}
      <div className="container px-4 pt-20 md:px-10 md:pt-32 lg:pt-40">
        <div className="jb-intro grid gap-10 border-b border-obsidian/10 pb-16 md:grid-cols-[minmax(0,1.15fr)_minmax(16rem,0.85fr)] md:items-end md:gap-16 md:pb-24">
          <div>
            <p className="mb-6 font-mono text-caption font-semibold uppercase tracking-[0.086em] text-obsidian/45">
              Experience / 2020 — 2024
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
            way I build — from first principles to working systems.
          </p>
        </div>
      </div>

      {/* ── sticky panel ── */}
      <div
        ref={stickyPanelRef}
        className="relative min-h-screen overflow-hidden"
      >
        {/* ── center spine — positioned at 62% of content width ── */}
        <div
          className="container pointer-events-none absolute inset-y-0 left-0 right-0 z-0 hidden md:block px-4 md:px-10"
          aria-hidden
        >
          <div className="relative h-full w-full">
            <div className="absolute inset-y-0" style={{ left: "62%" }}>
              <svg
                className="h-full w-[2px]"
                viewBox="0 0 2 100"
                preserveAspectRatio="none"
              >
                <line
                  ref={spineRef}
                  x1="1"
                  y1="0"
                  x2="1"
                  y2="100"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  className="text-obsidian/30"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex h-screen flex-col justify-start pt-[30vh]">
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
                className="jb-row relative border-b border-obsidian/10 py-6 md:py-8"
              >
                <div className="container px-4 md:px-10">
                  {/* two-column layout: name left of spine, badge on spine, meta+desc right */}
                  <div className="grid grid-cols-1 md:grid-cols-[62fr_auto_38fr] md:items-center md:gap-0">
                  {/* left: role name — right-aligned */}
                  <div className="jb-left overflow-hidden pr-6 md:text-right">
                    <h3 className="jb-role font-display text-[clamp(1.6rem,2.8vw,3rem)] leading-[0.9] tracking-[-0.055em]">
                      {entry.role.join(" ")}
                    </h3>
                    <p className="jb-org mt-2 font-mono text-caption uppercase tracking-[0.086em]">
                      {entry.org} · {entry.year}
                    </p>
                  </div>

                  {/* center: numbered badge — sits on spine */}
                  <div className="hidden md:flex md:items-center md:justify-center md:px-0">
                    <div
                      className="jb-badge relative z-10 flex h-8 w-8 shrink-0 items-center justify-center border font-mono text-[11px] font-semibold tabular-nums tracking-[0.04em]"
                      style={{ borderRadius: "2px" }}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </div>
                  </div>
                  {/* right: tag + description */}
                  <div className="jb-right overflow-hidden pl-0 md:pl-6">
                    <div className="mt-4 md:mt-0">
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
            <div className="container flex items-center justify-between px-4 py-6 font-mono text-caption uppercase tracking-[0.086em] text-obsidian/30 md:px-10">
              <span>Still building</span>
              <span aria-hidden>↘</span>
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
    paddingTop: state === "past" ? "1rem" : "2rem",
    paddingBottom: state === "past" ? "1rem" : "2rem",
  });

  if (leftEl) {
    gsap.set(leftEl, {
      height: state === "past" ? 0 : "auto",
      autoAlpha: state === "past" ? 0 : 1,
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
