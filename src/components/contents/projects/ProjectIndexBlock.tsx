"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { LayoutGrid, List } from "lucide-react";
import { gsap, ScrollTrigger, prefersReducedMotion, revealHeading } from "@/lib/motion";
import type { ProjectType, Status } from "@/app/data";
import BracketTag from "@/components/design/BracketTag";
import SectionHeading from "@/components/design/SectionHeading";
import ProjectTile from "@/components/design/ProjectTile";
import ProjectRow from "@/components/design/ProjectRow";
import { cn } from "@/lib/utils";

const pad = (n: number) => String(n).padStart(2, "0");

export type StatusFilter = { value: Status; count: number };

type FilterValue = "all" | Status;
type View = "grid" | "list";

type Props = {
  projects: ProjectType[];
  filters: StatusFilter[];
};

const VIEWS: { value: View; label: string; icon: typeof LayoutGrid }[] = [
  { value: "grid", label: "Grid", icon: LayoutGrid },
  { value: "list", label: "List", icon: List },
];

export default function ProjectIndexBlock({ projects, filters }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const firstRun = useRef(true);

  const [filter, setFilter] = useState<FilterValue>("all");
  const [view, setView] = useState<View>("grid");

  const numbered = useMemo(() => projects.map((project, i) => ({ project, index: pad(i + 1) })), [projects]);
  const visible = filter === "all" ? numbered : numbered.filter(({ project }) => project.status === filter);

  const filterTabs: { value: FilterValue; label: string; count: number }[] = [
    { value: "all", label: "All", count: projects.length },
    ...filters.map((f) => ({ value: f.value, label: f.value, count: f.count })),
  ];

  // Heading + toolbar entrance.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const mm = gsap.matchMedia(section);

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const heading = section.querySelector<HTMLElement>(".pi-heading");
      if (heading) revealHeading(heading);

      gsap.from(".pi-rule", {
        scaleX: 0,
        duration: 1.2,
        ease: "expo.out",
        scrollTrigger: { trigger: ".pi-toolbar", start: "top 90%", once: true },
      });
      gsap.from(".pi-toolbar > *", {
        y: 18,
        autoAlpha: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: { trigger: ".pi-toolbar", start: "top 90%", once: true },
      });
    });

    return () => mm.revert();
  }, []);

  // Items: scroll-triggered on first paint, immediate stagger after a filter or layout change.
  useEffect(() => {
    const results = resultsRef.current;
    if (!results) return;
    const initial = firstRun.current;
    firstRun.current = false;

    if (prefersReducedMotion()) {
      ScrollTrigger.refresh();
      return;
    }

    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>(".pi-item", results);

      if (initial) {
        items.forEach((item) => {
          const media = item.querySelector<HTMLElement>(".pi-media");
          const tl = gsap.timeline({ scrollTrigger: { trigger: item, start: "top 90%", once: true } });
          tl.from(item, { y: 40, autoAlpha: 0, duration: 0.9, ease: "power3.out" });
          if (media) {
            tl.from(
              media,
              { clipPath: "inset(8% 8% 8% 8% round 30px)", duration: 1.2, ease: "expo.out", clearProps: "clipPath" },
              0,
            );
          }
        });
      } else {
        gsap.from(items, { y: 32, autoAlpha: 0, duration: 0.7, ease: "power3.out", stagger: 0.05 });
      }
    }, results);

    // The list height changed, so triggers further down the page (footer) need new positions.
    ScrollTrigger.refresh();

    return () => ctx.revert();
  }, [filter, view]);

  // List view: a thumbnail that trails the pointer over the hovered row.
  useEffect(() => {
    if (view !== "list") return;
    const list = resultsRef.current;
    const preview = previewRef.current;
    if (!list || !preview) return;
    if (!window.matchMedia("(pointer: fine)").matches || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.set(preview, { xPercent: -50, yPercent: -50, scale: 0.6, autoAlpha: 0 });
      const xTo = gsap.quickTo(preview, "x", { duration: 0.6, ease: "power3" });
      const yTo = gsap.quickTo(preview, "y", { duration: 0.6, ease: "power3" });
      const images = gsap.utils.toArray<HTMLElement>("[data-preview-img]", preview);
      let shown = false;

      const onMove = (e: PointerEvent) => {
        if (!shown) gsap.set(preview, { x: e.clientX, y: e.clientY });
        xTo(e.clientX);
        yTo(e.clientY);
      };

      const onOver = (e: PointerEvent) => {
        const target = e.target instanceof Element ? e.target : null;
        const row = target?.closest<HTMLElement>("[data-preview]");
        if (!row) return;
        const key = row.dataset.preview;
        images.forEach((img) =>
          gsap.to(img, { autoAlpha: img.dataset.previewImg === key ? 1 : 0, duration: 0.3, overwrite: "auto" }),
        );
        if (!shown) {
          shown = true;
          gsap.set(preview, { x: e.clientX, y: e.clientY });
        }
        gsap.to(preview, { scale: 1, autoAlpha: 1, duration: 0.5, ease: "expo.out", overwrite: "auto" });
      };

      const onLeave = () => {
        shown = false;
        gsap.to(preview, { scale: 0.6, autoAlpha: 0, duration: 0.35, ease: "power3.in", overwrite: "auto" });
      };

      list.addEventListener("pointermove", onMove, { passive: true });
      list.addEventListener("pointerover", onOver, { passive: true });
      list.addEventListener("pointerleave", onLeave);

      return () => {
        list.removeEventListener("pointermove", onMove);
        list.removeEventListener("pointerover", onOver);
        list.removeEventListener("pointerleave", onLeave);
      };
    }, preview);

    return () => ctx.revert();
  }, [view, filter]);

  return (
    <section ref={sectionRef} id="projects" className="bg-bone-white py-24 text-obsidian lg:py-32">
      <div className="container">
        {/* Heading */}
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="mb-2">
              <SectionHeading className="pi-heading">The Index</SectionHeading>
            </div>
            <BracketTag className="text-obsidian/45">Filter by status</BracketTag>
          </div>
        </div>

        {/* Toolbar */}
        <div className="pi-toolbar relative mb-12 flex flex-col gap-6 lg:mb-16 lg:flex-row lg:items-end lg:justify-between">
          <span aria-hidden className="pi-rule pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left bg-obsidian/10" />

          <div role="group" aria-label="Filter projects by status" className="-mb-px flex gap-6 overflow-x-auto md:gap-8">
            {filterTabs.map((tab) => {
              const active = filter === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(tab.value)}
                  className={`relative flex shrink-0 items-start gap-1.5 pb-4 font-mono text-body uppercase tracking-[0.086em] transition-colors md:text-subheading md:tracking-[0.086em] ${
                    active ? "text-obsidian" : "text-obsidian/40 hover:text-obsidian"
                  }`}
                >
                  {tab.label}
                  <span className="pt-0.5 font-mono text-caption tabular-nums text-obsidian/40">{pad(tab.count)}</span>
                  <span
                    aria-hidden
                    className={cn(
                      "absolute inset-x-0 bottom-0 h-0.5 origin-left bg-obsidian transition-transform duration-500 ease-out",
                      active ? "scale-x-100" : "scale-x-0",
                    )}
                  />
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-6 pb-4">
            <span aria-live="polite" className="font-mono text-caption uppercase tracking-[0.086em] tabular-nums text-obsidian/45">
              Showing {pad(visible.length)} / {pad(projects.length)}
            </span>

            <div role="group" aria-label="Layout" className="flex gap-1 rounded-[4px] border border-obsidian/15 p-1">
              {VIEWS.map(({ value, label, icon: Icon }) => {
                const active = view === value;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setView(value)}
                    className={`inline-flex items-center gap-1.5 rounded-[3px] px-3 py-2 font-mono text-caption uppercase tracking-[0.086em] transition-colors ${
                      active ? "bg-obsidian text-bone-white" : "text-obsidian/60 hover:text-obsidian"
                    }`}
                  >
                    <Icon size={12} aria-hidden /> {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Results */}
        <div ref={resultsRef}>
          {view === "grid" ? (
            <ul className="grid grid-cols-1 gap-x-6 gap-y-16 md:grid-cols-2 lg:gap-x-10 lg:gap-y-20">
              {visible.map(({ project, index }, i) => (
                <li key={project.detailHref} className={cn("pi-item", i % 2 === 1 && "md:mt-24")}>
                  <ProjectTile project={project} index={index} />
                </li>
              ))}
            </ul>
          ) : (
            <ul className="border-b border-obsidian/10">
              {visible.map(({ project, index }) => (
                <li key={project.detailHref} className="pi-item border-t border-obsidian/10">
                  <ProjectRow project={project} index={index} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Hover preview for the list view (fine pointers only; hidden until a row is hovered). */}
      <div
        ref={previewRef}
        aria-hidden
        className={cn(
          "pointer-events-none fixed left-0 top-0 z-30 aspect-[4/3] w-[22rem] overflow-hidden rounded-image bg-fog opacity-0",
          view !== "list" && "hidden",
        )}
      >
        {numbered.map(({ project }) => (
          <div key={project.detailHref} data-preview-img={project.detailHref} className="invisible absolute inset-0 opacity-0">
            <Image src={project.thumbnail} alt="" fill sizes="22rem" className="object-cover" />
          </div>
        ))}
      </div>
    </section>
  );
}
