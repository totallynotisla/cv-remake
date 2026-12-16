"use client";

import { useEffect, useRef } from "react";
import { gsap, onLoaderDone } from "@/lib/motion";
import BracketTag from "@/components/design/BracketTag";
import ScrollIndicator from "@/components/layout/ScrollIndicator";
import Logo3D from "@/components/three/Logo3D";
import HeroSmoke from "@/components/three/HeroSmoke";

const HEADLINES: string[][] = [
  ["FULLSTACK", "DEVELOPER", "TURNING IDEAS", "INTO REALITY"],
  ["SPECIALIZE", "IN MODERN", "LOOKING PAGE"],
  ["CREATIVE", "PROBLEM SOLVER", "SHIPPING", "BEAUTIFUL CODE"],
];

const HEADING_CLASS =
  "font-display text-[clamp(2.25rem,10.5vw,3rem)] leading-none text-bone-white tracking-[-0.06em]";

export default function HeroBlock() {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const logoProgress = useRef(0);

  useEffect(() => {
    const mm = gsap.matchMedia(sectionRef.current ?? undefined);

    // Both conditions listed: matchMedia only runs the callback while at least one matches.
    const conditions = {
      reduce: "(prefers-reduced-motion: reduce)",
      motion: "(prefers-reduced-motion: no-preference)",
    };
    mm.add(conditions, (ctx) => {
      const groups = gsap.utils.toArray<HTMLElement>(".hero-headline-group");
      const line = (group: HTMLElement) =>
        gsap.utils.toArray<HTMLElement>(".hero-headline-line", group);

      const [g0, g1, g2] = groups;

      if (ctx.conditions?.reduce) {
        // No pin, no intro: only the first headline group is shown.
        gsap.set([...line(g1), ...line(g2)], { autoAlpha: 0 });
        return;
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "+=200%",
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            logoProgress.current = self.progress;
          },
        },
      });

      tl.to(
        line(g0),
        {
          autoAlpha: 0,
          yPercent: -25,
          duration: 0.25,
          stagger: 0.05,
          ease: "power2.in",
        },
        0.35,
      )
        .fromTo(
          line(g1),
          { autoAlpha: 0, yPercent: 25 },
          {
            autoAlpha: 1,
            yPercent: 0,
            duration: 0.3,
            stagger: 0.07,
            ease: "power2.out",
          },
          0.75,
        )
        .to(
          line(g1),
          {
            autoAlpha: 0,
            yPercent: -25,
            duration: 0.25,
            stagger: 0.05,
            ease: "power2.in",
          },
          1.55,
        )
        .fromTo(
          line(g2),
          { autoAlpha: 0, yPercent: 25 },
          {
            autoAlpha: 1,
            yPercent: 0,
            duration: 0.3,
            stagger: 0.07,
            ease: "power2.out",
          },
          1.95,
        )
        .to(
          line(g2),
          {
            autoAlpha: 0,
            yPercent: -25,
            duration: 0.25,
            stagger: 0.05,
            ease: "power2.in",
          },
          2.55,
        )
        .to(
          contentRef.current,
          { autoAlpha: 0, y: -32, duration: 0.5, ease: "power2.in" },
          2.9,
        )
        .to(
          ".hero-logo",
          { scale: 0.6, autoAlpha: 0, duration: 0.5, ease: "power2.in" },
          2.9,
        );
      tl.to(".hero-smoke", { autoAlpha: 0, duration: 0.5, ease: "power2.in" }, 2.9);

      const offLoader = onLoaderDone(() =>
        ctx.add(() => {
          const intro = gsap.timeline({ defaults: { ease: "expo.out" } });
          intro
            .from(".hero-grid", { autoAlpha: 0, duration: 1.2 }, 0)
            .from(line(g0), { yPercent: 110, duration: 1.2, stagger: 0.08 }, 0.1);

          gsap.utils.toArray<HTMLElement>(".hero-tag").forEach((el, i) => {
            const at = 0.45 + i * 0.08;
            intro
              .from(el, { autoAlpha: 0, duration: 0.01 }, at)
              .to(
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

          intro.from(".hero-scroll", { autoAlpha: 0, y: 12, duration: 0.8 }, 1);
        }),
      );

      return () => offLoader();
    });

    return () => mm.revert();
  }, []);

  return (
    <header
      ref={sectionRef}
      id="hero"
      className="relative min-h-screen flex flex-col justify-end pb-28 overflow-hidden px-5 bg-pure-black md:px-[10px] lg:justify-center lg:pb-0 lg:px-1"
    >
      <div
        aria-hidden
        className="hero-grid absolute inset-0 pointer-events-none bg-[radial-gradient(rgba(255,255,255,0.08)_1.5px,transparent_1.5px)] bg-[length:26px_26px]"
      />

      {/* The footer's smoke simulation as a backdrop: behind the logo and the text, never takes touches. */}
      <HeroSmoke className="hero-smoke pointer-events-none absolute inset-0 z-0" />

      {/* Below lg the logo takes the top of the screen behind the headline and lets touches through to the page. */}
      <div className="hero-logo pointer-events-none absolute inset-x-0 top-[9%] z-0 h-[48%] lg:pointer-events-auto lg:inset-0 lg:h-auto lg:z-[20]">
        <Logo3D className="absolute inset-0" progressRef={logoProgress} />
      </div>

      <div ref={contentRef} className="relative z-10 flex flex-col gap-6 lg:gap-12">
        <div className="hero-tags flex max-w-full flex-wrap items-center gap-1 self-start lg:justify-end lg:self-end">
          <BracketTag className="hero-tag text-lavender">AVAILABLE</BracketTag>
          <BracketTag className="hero-tag text-bone-white/50">4+ YEARS</BracketTag>
          <BracketTag className="hero-tag text-bone-white/50">FULLSTACK</BracketTag>
          <BracketTag className="hero-tag text-bone-white/50">UI/UX</BracketTag>
        </div>

        <div className="grid max-w-4xl lg:ml-12">
          {HEADLINES.map((lines, i) => {
            const heading =
              i === 0 ? (
                <h1 className={HEADING_CLASS}>
                  {lines.map((l, j) => (
                    <span
                      key={j}
                      className="hero-headline-line-wrap block overflow-hidden"
                    >
                      <span className="hero-headline-line block">{l}</span>
                    </span>
                  ))}
                </h1>
              ) : (
                <div aria-hidden className={HEADING_CLASS}>
                  {lines.map((l, j) => (
                    <span
                      key={j}
                      className="hero-headline-line-wrap block overflow-hidden"
                    >
                      <span className="hero-headline-line block">{l}</span>
                    </span>
                  ))}
                </div>
              );
            return (
              <div key={i} className="hero-headline-group [grid-area:1/1]">
                {heading}
              </div>
            );
          })}
        </div>
      </div>

      <div className="hero-scroll absolute bottom-2 left-0 right-0 z-10">
        <div className="text-bone-white">
          <ScrollIndicator />
        </div>
      </div>
    </header>
  );
}
