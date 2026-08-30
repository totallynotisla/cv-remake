"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import BracketTag from "@/components/design/BracketTag";
import ScrollIndicator from "@/components/layout/ScrollIndicator";
import Logo3D from "@/components/three/Logo3D";

gsap.registerPlugin(ScrollTrigger);

const HEADLINES: string[][] = [
  ["FULLSTACK", "DEVELOPER", "TURNING IDEAS", "INTO REALITY"],
  ["SPECIALIZE", "IN MODERN", "LOOKING PAGE"],
  ["CREATIVE", "PROBLEM SOLVER", "SHIPPING", "BEAUTIFUL CODE"],
];

const HEADING_CLASS =
  "font-display text-5xl leading-none text-bone-white tracking-[-0.06em]";

export default function HeroBlock() {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const groups = gsap.utils.toArray<HTMLElement>(".hero-headline-group");
      const line = (group: HTMLElement) =>
        gsap.utils.toArray<HTMLElement>(".hero-headline-line", group);

      const [g0, g1, g2] = groups;
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "+=250%",
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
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
        0.95,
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
          1.35,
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
          2.15,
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
          2.55,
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
          3.15,
        )
        .to(
          contentRef.current,
          { autoAlpha: 0, y: -32, duration: 0.5, ease: "power2.in" },
          3.5,
        );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <header
      ref={sectionRef}
      id="hero"
      className="relative min-h-screen flex flex-col justify-center overflow-hidden px-4 bg-pure-black"
    >
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.08) 1.5px, transparent 1.5px)",
          backgroundSize: "26px 26px",
        }}
      />

      <Logo3D />

      <div ref={contentRef} className="relative z-10 flex flex-col gap-12">
        <div
          className="flex flex-wrap items-center justify-end gap-4 self-end"
          data-reveal
        >
          <BracketTag className="text-lavender">AVAILABLE</BracketTag>
          <BracketTag className="text-bone-white/50">4+ YEARS</BracketTag>
          <BracketTag className="text-bone-white/50">FULLSTACK</BracketTag>
          <BracketTag className="text-bone-white/50">UI/UX</BracketTag>
        </div>

        <div className="grid max-w-4xl ml-12">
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

      <div
        className="absolute bottom-8 left-0 right-0 z-10"
        data-reveal
        data-reveal-delay="300"
      >
        <div className="text-bone-white">
          <ScrollIndicator />
        </div>
      </div>
    </header>
  );
}
