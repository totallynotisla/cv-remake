"use client";

import { cloneElement, useEffect, useRef } from "react";
import type { Techstack } from "@/app/data";
import { gsap, ScrollTrigger } from "@/lib/motion";

type Props = {
  items: Techstack[];
};

const OUTLINE = "rgba(255,255,255,0.45)";

function Row({ items, outlined, hidden }: { items: Techstack[]; outlined: boolean; hidden: boolean }) {
  return (
    <div aria-hidden={hidden || undefined} className={`mq-row flex w-max ${outlined ? "mt-4" : ""}`}>
      {[0, 1].map((copy) => (
        <ul
          key={copy}
          aria-hidden={copy === 1 || undefined}
          className={`flex shrink-0 ${
            outlined ? "text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.45)]" : ""
          }`}
        >
          {items.map((t) => (
            <li
              key={t.name}
              className="flex items-center gap-4 pr-12 font-display text-[clamp(2.5rem,6vw,5.5rem)] uppercase leading-none tracking-[-0.04em]"
            >
              {cloneElement(t.icon, {
                color: outlined ? OUTLINE : "currentColor",
                className: "size-[0.7em] shrink-0",
              })}
              {t.name}
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
}

export default function MarqueeBlock({ items }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const reversed = [...items].reverse();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const mm = gsap.matchMedia(section);

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const rows = gsap.utils.toArray<HTMLElement>(".mq-row", section);
      const loops = rows.map((row, i) => {
        const dir = i === 0 ? 1 : -1;
        return gsap.fromTo(
          row,
          { xPercent: dir === 1 ? 0 : -50 },
          { xPercent: dir === 1 ? -50 : 0, duration: 40, ease: "none", repeat: -1 },
        );
      });

      let lastDir = 1;
      // Hovering the band pauses it (WCAG 2.2.2: moving content longer than 5 s needs a way to stop it).
      let paused = false;
      const ease = (timeScale: number, duration: number) =>
        loops.forEach((l) => gsap.to(l, { timeScale, duration, overwrite: true }));

      ScrollTrigger.create({
        trigger: section,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          lastDir = self.direction;
          if (paused) return;
          ease(self.direction * (1 + Math.min(Math.abs(self.getVelocity()) / 400, 4)), 0.2);
        },
      });

      const settle = () => {
        if (!paused) ease(lastDir, 0.8);
      };
      const pause = () => {
        paused = true;
        ease(0, 0.6);
      };
      const resume = () => {
        paused = false;
        settle();
      };
      ScrollTrigger.addEventListener("scrollEnd", settle);
      section.addEventListener("pointerenter", pause);
      section.addEventListener("pointerleave", resume);
      return () => {
        ScrollTrigger.removeEventListener("scrollEnd", settle);
        section.removeEventListener("pointerenter", pause);
        section.removeEventListener("pointerleave", resume);
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="techstacks"
      aria-labelledby="techstacks-heading"
      className="overflow-hidden bg-pure-black py-20 text-bone-white"
    >
      <h2 id="techstacks-heading" className="sr-only">
        Tech stack
      </h2>
      <Row items={items} outlined={false} hidden={false} />
      <Row items={reversed} outlined hidden />
    </section>
  );
}
