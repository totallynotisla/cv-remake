"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import BracketTag from "@/components/design/BracketTag";
import SectionHeading from "@/components/design/SectionHeading";
import Logo3D from "@/components/three/Logo3D";

gsap.registerPlugin(ScrollTrigger);

const SKILLS = [
  "Fullstack Development",
  "UI / UX Design",
  "DevOps & CI/CD",
  "REST API Design",
  "Database Architecture",
];

export default function AboutBlock() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".ab-heading",
        { yPercent: 110, autoAlpha: 0 },
        {
          yPercent: 0,
          autoAlpha: 1,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".ab-heading-wrap",
            start: "top 85%",
          },
        },
      );

      gsap.fromTo(
        ".ab-body",
        { yPercent: 20, autoAlpha: 0 },
        {
          yPercent: 0,
          autoAlpha: 1,
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".ab-body",
            start: "top 88%",
          },
        },
      );

      gsap.fromTo(
        ".ab-skill",
        { xPercent: -10, autoAlpha: 0 },
        {
          xPercent: 0,
          autoAlpha: 1,
          duration: 0.5,
          ease: "power2.out",
          stagger: 0.08,
          scrollTrigger: {
            trigger: ".ab-skills",
            start: "top 85%",
          },
        },
      );

      gsap.fromTo(
        ".ab-sculpture",
        { autoAlpha: 0, scale: 0.85 },
        {
          autoAlpha: 1,
          scale: 1,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".ab-sculpture",
            start: "top 80%",
          },
        },
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="border-t border-pure-black/12 bg-bone-white px-4 py-[6rem] md:px-10"
    >
      <div className="grid container grid-cols-1 gap-48 md:grid-cols-2">
        {/* Left column */}
        <div className="flex flex-col gap-24">
          <div>
            <div className="mb-8 overflow-hidden ab-heading-wrap">
              <SectionHeading className="text-6xl">
                About Me
              </SectionHeading>
            </div>
            <BracketTag>
              Fullstack Engineer
            </BracketTag>
          </div>

          <p className="ab-body font-sans text-body text-obsidian/70 leading-body max-w-prose">
            Based in Bali, Indonesia. I build fast, accessible, and visually
            refined web products — from pixel-perfect UIs to production-grade
            backend systems. 4+ years bridging design and engineering on
            real-world projects.
          </p>

          <p className="ab-body font-sans text-body text-obsidian/70 leading-body max-w-prose">
            I care deeply about the craft: clean architecture, thoughtful
            interactions, and code that survives long after the deadline.
          </p>

          {/* Skills list */}
          <ul className="ab-skills flex flex-col gap-8 border-t border-pure-black/12 pt-24">
            {SKILLS.map((skill) => (
              <li
                key={skill}
                className="ab-skill flex items-center justify-between border-b border-pure-black/8 pb-8"
              >
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.086em] text-obsidian">
                  {skill}
                </span>
                <span
                  aria-hidden
                  className="font-mono text-[11px] font-semibold text-obsidian/40"
                >
                  ↗
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right column — 3D sculpture anchor */}
        <div className="flex items-center justify-center">
          <Logo3D className="ab-sculpture aspect-square w-full" />
        </div>
      </div>
    </section>
  );
}
