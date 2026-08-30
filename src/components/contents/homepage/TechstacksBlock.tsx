"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TechRow1, TechRow2 } from "@/components/master/Techstacks";

gsap.registerPlugin(ScrollTrigger);

// Mask fades logos out well before screen edges
const MASK =
  "linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)";

export default function TechstacksBlock() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".ts-heading",
        { yPercent: 110, autoAlpha: 0 },
        {
          yPercent: 0,
          autoAlpha: 1,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: { trigger: ".ts-heading-wrap", start: "top 85%" },
        },
      );

      // Row 1 → scrolls left
      gsap.to(".ts-track-1", {
        xPercent: -50,
        duration: 32,
        ease: "none",
        repeat: -1,
      });

      // Row 2 → scrolls right (starts at -50%, goes to 0)
      gsap.fromTo(
        ".ts-track-2",
        { xPercent: -50 },
        { xPercent: 0, duration: 28, ease: "none", repeat: -1 },
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="techstacks"
      className="overflow-hidden border-none bg-pure-black py-5 md:py-28"
    >
      <div className="container">
        {/* Centered heading */}
        <div className="overflow-hidden ts-heading-wrap mb-14 text-center px-1">
          <p className="ts-heading font-display text-[40px] md:text-[48px] font-light tracking-[-0.04em] text-bone-white">
            Tools &amp; Technologies I work with.
          </p>
        </div>

        {/* Constrained marquee area — doesn't bleed edge to edge */}
        <div
          className="mx-auto max-w-[90vw] overflow-hidden flex flex-col gap-[10px] [mask-image:linear-gradient(to_right,transparent_0%,black_12%,black_88%,transparent_100%)]"
        >
          {/* Row 1 — left */}
          <div className="relative flex overflow-hidden">
            <div className="ts-track-1 flex shrink-0 items-center will-change-transform">
              <div className="flex shrink-0 items-center">
                <TechRow1 />
              </div>
              <div className="flex shrink-0 items-center" aria-hidden>
                <TechRow1 />
              </div>
            </div>
          </div>

          {/* Row 2 — right */}
          <div className="relative flex overflow-hidden">
            <div className="ts-track-2 flex shrink-0 items-center will-change-transform">
              <div className="flex shrink-0 items-center">
                <TechRow2 />
              </div>
              <div className="flex shrink-0 items-center" aria-hidden>
                <TechRow2 />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
