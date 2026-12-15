"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { gsap, revealHeading } from "@/lib/motion";
import BracketTag from "@/components/design/BracketTag";
import SectionHeading from "@/components/design/SectionHeading";
import type { ProjectType } from "@/app/data";

const pad = (n: number) => String(n).padStart(2, "0");

const CLIP_FULL = "inset(0% 0% 0% 0% round 30px)";

type Props = {
  projects: ProjectType[];
  totalProjects: number;
};

export default function FeaturedWorkBlock({ projects, totalProjects }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const pin = pinRef.current;
    const wrap = wrapRef.current;
    const track = trackRef.current;
    if (!section || !pin || !wrap || !track) return;

    const heading = section.querySelector<HTMLElement>(".fw-heading");
    const panels = gsap.utils.toArray<HTMLElement>(".fw-panel", track);
    const n = projects.length;
    const mm = gsap.matchMedia(section);

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      if (heading) revealHeading(heading);
    });

    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const distance = () => {
        const cs = getComputedStyle(wrap);
        const inner =
          wrap.clientWidth -
          parseFloat(cs.paddingLeft) -
          parseFloat(cs.paddingRight);
        return Math.max(0, track.scrollWidth - inner);
      };

      const skewTo = gsap.quickTo(panels, "skewX", {
        duration: 0.5,
        ease: "power3",
      });

      const scroll = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: pin,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (counterRef.current) {
              const idx = gsap.utils.clamp(
                1,
                n,
                Math.round(self.progress * (n - 1)) + 1,
              );
              counterRef.current.textContent = pad(idx);
            }
            skewTo(gsap.utils.clamp(-6, 6, self.getVelocity() / -300));
          },
          onScrubComplete: () => skewTo(0),
        },
      });

      panels.forEach((panel, i) => {
        gsap.fromTo(
          panel,
          { clipPath: "inset(10% 10% 10% 10% round 30px)" },
          {
            clipPath: CLIP_FULL,
            ease: "none",
            scrollTrigger:
              i === 0
                ? {
                    trigger: section,
                    start: "top 75%",
                    end: "top top",
                    scrub: true,
                  }
                : {
                    trigger: panel,
                    containerAnimation: scroll,
                    start: "left right",
                    end: "left 70%",
                    scrub: true,
                  },
          },
        );

        const media = panel.querySelector<HTMLElement>(".fw-media");
        if (media) {
          gsap.fromTo(
            media,
            { xPercent: 6 },
            {
              xPercent: -6,
              ease: "none",
              scrollTrigger: {
                trigger: panel,
                containerAnimation: scroll,
                start: "left right",
                end: "right left",
                scrub: true,
              },
            },
          );
        }
      });
    });

    mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
      panels.forEach((panel) => {
        gsap.fromTo(
          panel,
          { clipPath: "inset(12% 6% 12% 6% round 30px)" },
          {
            clipPath: CLIP_FULL,
            duration: 1.1,
            ease: "expo.out",
            scrollTrigger: { trigger: panel, start: "top 85%", once: true },
          },
        );
      });
    });

    return () => mm.revert();
  }, [projects.length]);

  return (
    <section
      ref={sectionRef}
      id="work"
      className="overflow-hidden bg-bone-white"
    >
      <div
        ref={pinRef}
        className="fw-pin flex flex-col py-12 motion-safe:lg:h-screen motion-safe:lg:justify-center motion-safe:lg:py-0 motion-safe:lg:pt-28"
      >
        {/* Header row */}
        <div className="container mb-12 flex items-end justify-between gap-4 px-1 md:px-[10px]">
          <div>
            <div className="mb-2">
              <SectionHeading className="fw-heading">
                Featured Work
              </SectionHeading>
            </div>
            <BracketTag>Selected Projects</BracketTag>
          </div>

          <div className="hidden items-center gap-6 lg:flex">
            <span className="hidden font-mono text-caption uppercase tracking-[0.086em] tabular-nums text-obsidian/45 motion-safe:lg:inline">
              <span ref={counterRef}>01</span> / {pad(projects.length)}
            </span>
            <Link
              href="/projects"
              data-magnetic
              className="flex items-center gap-1 rounded-ui border border-pure-black/12 px-4 py-1 font-mono text-caption text-obsidian transition-colors hover:bg-obsidian hover:text-bone-white"
            >
              All Work <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>

        {/* Gallery track */}
        <div ref={wrapRef} className="container px-1 md:px-[10px]">
          <div
            ref={trackRef}
            className="fw-track flex flex-col gap-6 motion-safe:lg:w-max motion-safe:lg:flex-row motion-safe:lg:items-stretch"
          >
            {projects.map((project, i) => (
              <article
                key={project.detailHref}
                className="fw-panel group relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-image bg-fog motion-safe:lg:aspect-[16/10] motion-safe:lg:w-[min(64vw,880px)]"
              >
                <Link
                  href={`/projects/${project.detailHref}`}
                  data-cursor="view"
                  className="absolute inset-0 block focus-visible:[outline-offset:-4px]"
                >
                  <div className="fw-media absolute inset-y-0 -inset-x-[10%]">
                    <Image
                      src={project.thumbnail}
                      alt={project.name}
                      fill
                      sizes="(min-width: 1024px) 64vw, 100vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </div>

                  <div className="absolute inset-0 bg-gradient-to-t from-pure-black/75 via-pure-black/15 to-transparent" />

                  <span className="absolute left-6 top-6 font-mono text-caption uppercase tracking-[0.086em] tabular-nums text-bone-white/70">
                    {pad(i + 1)}
                  </span>
                  <div className="absolute right-6 top-6">
                    <BracketTag className="text-bone-white">
                      {project.status}
                    </BracketTag>
                  </div>

                  <div className="absolute bottom-6 left-6 right-6 flex flex-col gap-3">
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="line-clamp-2 font-display text-[clamp(1.75rem,3vw,3rem)] leading-[0.95] tracking-[-0.04em] text-bone-white">
                        {project.name}
                      </span>
                      {project.year && (
                        <span className="font-mono text-caption uppercase tracking-[0.086em] text-bone-white">
                          {project.year}
                        </span>
                      )}
                    </div>
                    <p className="line-clamp-2 max-w-prose font-sans text-body text-bone-white/80">
                      {project.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      {project.Techstacks.slice(0, 3).map((t) => (
                        <span
                          key={t.name}
                          className="inline-flex items-center rounded-pill border border-bone-white/30 bg-bone-white/10 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.086em] text-bone-white"
                        >
                          {t.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </Link>
              </article>
            ))}

            {/* End card */}
            <article className="fw-panel relative flex aspect-[4/3] w-full shrink-0 flex-col justify-between rounded-image bg-pure-black p-8 text-bone-white motion-safe:lg:aspect-auto motion-safe:lg:w-[min(32vw,440px)]">
              <BracketTag className="text-bone-white/50">Archive</BracketTag>
              <p className="font-display text-[clamp(2.5rem,4vw,4rem)] leading-[0.9] tracking-[-0.05em]">
                All projects
              </p>
              <Link
                href="/projects"
                data-magnetic
                className="inline-flex w-fit items-center gap-2 rounded-[4px] bg-bone-white px-6 py-3 font-mono text-caption font-semibold uppercase tracking-[0.086em] text-pure-black transition-opacity hover:opacity-80"
              >
                See all {totalProjects} projects <ArrowUpRight size={14} />
              </Link>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
