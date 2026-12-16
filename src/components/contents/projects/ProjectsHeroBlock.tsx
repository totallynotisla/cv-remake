"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowDown, ArrowLeft, Slash } from "lucide-react";
import { gsap, onLoaderDone } from "@/lib/motion";
import BracketTag from "@/components/design/BracketTag";

const pad = (n: number) => String(n).padStart(2, "0");

type Props = {
  total: number;
  liveCount: number;
  toolCount: number;
};

export default function ProjectsHeroBlock({ total, liveCount, toolCount }: Props) {
  const sectionRef = useRef<HTMLElement>(null);

  const stats = [
    { label: "Projects", value: pad(total) },
    { label: "Live & Maintained", value: pad(liveCount) },
    { label: "Tools Used", value: pad(toolCount) },
  ];

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const mm = gsap.matchMedia(section);

    mm.add("(prefers-reduced-motion: no-preference)", (ctx) => {
      // Hide before the loader lifts so nothing pops in a frame early.
      gsap.set(".ph-line", { yPercent: 110 });
      gsap.set([".ph-crumbs", ".ph-lead", ".ph-stat > :not(.ph-rule)", ".ph-jump"], { autoAlpha: 0, y: 24 });
      gsap.set(".ph-rule", { scaleX: 0 });
      gsap.set(".ph-tag", { autoAlpha: 0 });

      const offLoader = onLoaderDone(() =>
        ctx.add(() => {
          const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
          tl.from(".ph-grid", { autoAlpha: 0, duration: 1.2 }, 0)
            .to(".ph-crumbs", { autoAlpha: 1, y: 0, duration: 0.8 }, 0)
            .to(".ph-line", { yPercent: 0, duration: 1.2, stagger: 0.08 }, 0.1);

          gsap.utils.toArray<HTMLElement>(".ph-tag").forEach((el, i) => {
            const at = 0.4 + i * 0.08;
            tl.set(el, { autoAlpha: 1 }, at).to(
              el,
              {
                duration: 0.8,
                scrambleText: {
                  text: el.textContent ?? "",
                  chars: "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",
                  speed: 0.6,
                },
              },
              at,
            );
          });

          tl.to(".ph-lead", { autoAlpha: 1, y: 0, duration: 0.9 }, 0.55)
            .to(".ph-rule", { scaleX: 1, duration: 1.2, stagger: 0.1 }, 0.6)
            .to(".ph-stat > :not(.ph-rule)", { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.05 }, 0.7)
            .to(".ph-jump", { autoAlpha: 1, y: 0, duration: 0.8 }, 0.9);
        }),
      );

      return () => offLoader();
    });

    return () => mm.revert();
  }, []);

  return (
    // id="hero" lets TopBar stay transparent over this block and turn solid once it scrolls away.
    <header ref={sectionRef} id="hero" className="relative isolate overflow-hidden bg-pure-black text-bone-white">
      <div
        aria-hidden
        className="ph-grid pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(rgba(255,255,255,0.08)_1.5px,transparent_1.5px)] bg-[length:26px_26px] [mask-image:linear-gradient(to_bottom,black_40%,transparent)]"
      />

      <div className="container flex min-h-[80svh] flex-col justify-end pb-12 pt-32 lg:min-h-[88svh] lg:pt-40">
        <nav
          aria-label="Breadcrumb"
          className="ph-crumbs mb-auto flex items-center gap-2 pb-16 font-mono text-caption uppercase tracking-[0.086em] text-bone-white/50"
        >
          <Link href="/" className="link-draw inline-flex items-center gap-1.5 transition-colors hover:text-bone-white">
            <ArrowLeft size={12} /> Home
          </Link>
          <Slash aria-hidden size={10} className="text-bone-white/30" />
          <span aria-current="page" className="text-bone-white">
            Work
          </span>
        </nav>

        <div className="mb-6 flex flex-wrap items-center gap-1">
          <BracketTag className="ph-tag text-lavender">AVAILABLE</BracketTag>
          <BracketTag className="ph-tag text-bone-white/50">ARCHIVE</BracketTag>
          <BracketTag className="ph-tag text-bone-white/50">SELECTED &amp; PERSONAL</BracketTag>
        </div>

        <h1 className="font-display text-[clamp(3.5rem,14vw,13rem)] uppercase leading-[0.86] tracking-[-0.07em]">
          <span className="block overflow-hidden pt-[0.04em]">
            <span className="ph-line block">All</span>
          </span>
          <span className="block overflow-hidden pt-[0.04em]">
            <span className="ph-line flex items-start gap-2 md:gap-4">
              Projects
              <sup className="mt-[0.35em] font-mono text-caption tracking-[0.086em] text-bone-white/50 md:text-subheading md:tracking-[0.086em]">
                ({pad(total)})
              </sup>
            </span>
          </span>
        </h1>

        <div className="mt-12 grid grid-cols-1 gap-12 md:mt-20 lg:grid-cols-12 lg:items-end lg:gap-6">
          <p className="ph-lead max-w-[30rem] font-sans text-subheading text-bone-white/60 lg:col-span-5">
            A running index of what I have designed, built and shipped: event platforms, client websites, developer
            tools and visual novel ports.
          </p>

          <dl className="grid grid-cols-3 gap-4 lg:col-span-6 lg:col-start-7 lg:gap-6">
            {stats.map((s) => (
              <div key={s.label} className="ph-stat relative flex flex-col-reverse gap-3 pt-4">
                <span
                  aria-hidden
                  className="ph-rule pointer-events-none absolute inset-x-0 top-0 h-px origin-left bg-bone-white/15"
                />
                <dt className="font-mono text-caption uppercase tracking-[0.086em] text-bone-white/50">{s.label}</dt>
                <dd className="font-display text-heading-sm tabular-nums tracking-[-0.04em] md:text-heading md:tracking-[-0.04em]">
                  {s.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <a
          href="#projects"
          className="ph-jump mt-12 inline-flex w-fit items-center gap-2 font-mono text-caption uppercase tracking-[0.086em] text-bone-white/50 transition-colors hover:text-bone-white"
        >
          <ArrowDown size={12} /> Browse the index
        </a>
      </div>
    </header>
  );
}
